import {registrationDetails,driveFields,initialApplication,trackedApplication,transitionApplication,registrationRows} from '../shared/driveTracking.js';
import {registrationWorkbook,registrationFilename,XLSX_MIME} from '../shared/registrationWorkbook.js';
import {handbookMaterials} from '../shared/handbooks.js';
import {runRemote} from './runner.js';
import {mergeContent,detailedResume,extractResumeName,verifyResumeName,resumeUpdates} from '../shared/academy.js';
import {resumeGuidance,compareSkillsWithTracks,extractStudentSkills,getRoadmapFingerprint,buildPersonalizationAIPrompt} from '../shared/resumeGuidance.js';
import {tutorAnswer,topics,materialsSeed} from '../shared/curriculum.js';
import {askAI,aiConfigured} from './ai.js';
import {QUESTION_BANK} from './questionBank.js';
import {getSampleQuestionsForCompany} from './companyQuestionBankSeed.js';
import 'dotenv/config';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import express from 'express';import mongoose from 'mongoose';import bcrypt from 'bcryptjs';import jwt from 'jsonwebtoken';import cors from 'cors';import helmet from 'helmet';import rateLimit from 'express-rate-limit';import multer from 'multer';import pdf from 'pdf-parse/lib/pdf-parse.js';import {MongoMemoryServer} from 'mongodb-memory-server-core';import{User,Drive,Application,Material,Content,CompanyPrep,UserPrepProgress,MockInterview,CompanyPracticeSet,CompanyPracticeAttempt,CompanyQuestion}from'./models.js';import {match,analyze,students,companies,admin as seedAdmin} from '../shared/data.js';

function calculateReadiness(companyPrep, progress, userSkills = []) {
  const requiredSkills = companyPrep?.requiredSkills || [];
  const aptitudeTopics = companyPrep?.aptitudeTopics || [];

  const skillWeightTotal = requiredSkills.reduce((sum, item) => sum + (Number(item.weight) || 1), 0);
  const topicWeightTotal = aptitudeTopics.reduce((sum, item) => sum + (Number(item.weight) || 1), 0);

  const normalizedUserSkills = (userSkills || []).map((s) => String(s).toLowerCase().trim());
  const completedSkills = (progress?.completedSkills || []).map((s) => String(s).toLowerCase().trim());

  const skillScore = skillWeightTotal
    ? requiredSkills.reduce((sum, item) => {
        const itemLower = String(item.skill || '').toLowerCase().trim();
        const done = completedSkills.includes(itemLower) || normalizedUserSkills.includes(itemLower);
        return sum + (done ? (Number(item.weight) || 1) : 0);
      }, 0) / skillWeightTotal
    : 1;

  const completedTopics = (progress?.completedTopics || []).map((t) => String(t).toLowerCase().trim());
  const topicScore = topicWeightTotal
    ? aptitudeTopics.reduce((sum, item) => {
        const itemLower = String(item.topic || '').toLowerCase().trim();
        const done = completedTopics.includes(itemLower);
        return sum + (done ? (Number(item.weight) || 1) : 0);
      }, 0) / topicWeightTotal
    : 1;

  const skillsRatio = Number(companyPrep?.readinessWeight?.skillsWeight ?? 50) || 50;
  const topicsRatio = Number(companyPrep?.readinessWeight?.topicsWeight ?? 50) || 50;
  const totalRatio = skillsRatio + topicsRatio || 100;

  const total = (skillScore * skillsRatio + topicScore * topicsRatio) / totalRatio;
  return Math.max(0, Math.min(100, Math.round(total * 100)));
}

function normalizeCompanyPrepInput(input = {}) {
  const normalizeRecords = (items, keyName) => {
    const source = Array.isArray(items) ? items : typeof items === 'string' ? items.split(',') : [];
    return source.map((item) => {
      if (typeof item === 'string') {
        const text = item.trim();
        if (!text) return null;
        return { [keyName]: text, weight: 1, priority: 'medium' };
      }
      const name = String(item?.[keyName] || item?.skill || item?.topic || '').trim();
      if (!name) return null;
      return {
        [keyName]: name,
        weight: Number(item?.weight ?? 1) || 1,
        priority: ['low', 'medium', 'high'].includes(item?.priority) ? item.priority : 'medium',
      };
    }).filter(Boolean);
  };

  const companyName = String(input.companyName || '').trim();
  const role = String(input.role || '').trim();
  if (!companyName || !role) throw Error('companyName and role are required.');

  return {
    companyName,
    role,
    domain: String(input.domain || 'Software Engineering').trim() || 'Software Engineering',
    requiredSkills: normalizeRecords(input.requiredSkills, 'skill'),
    aptitudeTopics: normalizeRecords(input.aptitudeTopics, 'topic'),
    interviewPatterns: Array.isArray(input.interviewPatterns)
      ? input.interviewPatterns.map((pattern) => ({
          roundName: String(pattern?.roundName || 'Round').trim(),
          pattern: String(pattern?.pattern || '').trim(),
          focusAreas: Array.isArray(pattern?.focusAreas) ? pattern.focusAreas.map(String).filter(Boolean) : [],
          sampleQuestions: Array.isArray(pattern?.sampleQuestions) ? pattern.sampleQuestions.map(String).filter(Boolean) : [],
        })).filter((pattern) => pattern.roundName)
      : [],
    readinessWeight: {
      skillsWeight: Number(input.readinessWeight?.skillsWeight ?? 50) || 50,
      topicsWeight: Number(input.readinessWeight?.topicsWeight ?? 50) || 50,
    },
    materials: Array.isArray(input.materials) ? input.materials : [],
  };
}

const DEFAULT_COMPANY_PREP_PROFILES = [
  { companyName: 'Infosys', role: 'System Engineer', domain: 'Software Engineering', requiredSkills: [{ skill: 'Java', weight: 2, priority: 'high' }, { skill: 'Data Structures', weight: 2, priority: 'high' }, { skill: 'SQL', weight: 2, priority: 'high' }, { skill: 'Communication', weight: 1, priority: 'medium' }, { skill: 'Problem Solving', weight: 2, priority: 'high' }], aptitudeTopics: [{ topic: 'Percentages', weight: 1, priority: 'medium' }, { topic: 'Number Series', weight: 1, priority: 'medium' }, { topic: 'Logical Reasoning', weight: 1, priority: 'high' }, { topic: 'Verbal Ability', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'Online Assessment', pattern: 'Aptitude + Pseudocode + Verbal', focusAreas: ['Quantitative', 'Pseudocode', 'English'], sampleQuestions: ['Trace the output of a pseudocode snippet.'] }, { roundName: 'Technical Interview', pattern: 'DSA + SQL + OOP', focusAreas: ['Arrays', 'DBMS', 'Java OOP'], sampleQuestions: ['Explain your approach to joins.', 'Write a Java class with inheritance.'] }, { roundName: 'HR Interview', pattern: 'Behavioral + Communication', focusAreas: ['Self-introduction', 'Situational questions'], sampleQuestions: ['Tell me about yourself.', 'Why Infosys?'] }] },
  { companyName: 'TCS', role: 'Software Developer', domain: 'Software Engineering', requiredSkills: [{ skill: 'Python', weight: 2, priority: 'high' }, { skill: 'OOP', weight: 2, priority: 'high' }, { skill: 'DBMS', weight: 2, priority: 'medium' }, { skill: 'Problem Solving', weight: 2, priority: 'high' }, { skill: 'Communication', weight: 1, priority: 'medium' }], aptitudeTopics: [{ topic: 'Time and Work', weight: 1, priority: 'medium' }, { topic: 'Speed and Distance', weight: 1, priority: 'medium' }, { topic: 'Verbal Ability', weight: 1, priority: 'medium' }, { topic: 'Data Interpretation', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'TCS NQT', pattern: 'Aptitude + Verbal + Coding', focusAreas: ['Quantitative', 'Verbal', 'Programming Logic'], sampleQuestions: ['Identify the correct sentence.', 'Find the missing number in series.'] }, { roundName: 'Technical Interview', pattern: 'Core CS + Projects', focusAreas: ['OOP', 'Operating Systems', 'Projects'], sampleQuestions: ['Explain polymorphism with an example.', 'Describe your major project.'] }, { roundName: 'HR Interview', pattern: 'Communication + Goals', focusAreas: ['Motivation', 'Teamwork', 'Learning attitude'], sampleQuestions: ['Where do you see yourself in 5 years?'] }] },
  { companyName: 'Wipro', role: 'Project Engineer', domain: 'Software Engineering', requiredSkills: [{ skill: 'C++', weight: 2, priority: 'medium' }, { skill: 'Data Structures', weight: 2, priority: 'high' }, { skill: 'Networking', weight: 1, priority: 'medium' }, { skill: 'Pseudocode', weight: 2, priority: 'high' }, { skill: 'SQL', weight: 1, priority: 'medium' }], aptitudeTopics: [{ topic: 'Profit and Loss', weight: 1, priority: 'medium' }, { topic: 'Blood Relations', weight: 1, priority: 'medium' }, { topic: 'Sentence Completion', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'AMCAT/NLTH', pattern: 'Aptitude + Technical + Pseudocode', focusAreas: ['Pseudocode', 'DBMS', 'C/C++'], sampleQuestions: ['Write a pseudocode for a loop.', 'Explain a deadlock scenario.'] }, { roundName: 'HR Interview', pattern: 'Communication and Motivation', focusAreas: ['Motivation', 'Teamwork', 'Adaptability'], sampleQuestions: ['Why do you want to work with us?', 'Tell me about a team project.'] }] },
  { companyName: 'Accenture', role: 'Associate Software Engineer', domain: 'Software Engineering', requiredSkills: [{ skill: 'Communication', weight: 2, priority: 'high' }, { skill: 'Problem Solving', weight: 2, priority: 'high' }, { skill: 'Java or Python', weight: 2, priority: 'high' }, { skill: 'SQL', weight: 1, priority: 'medium' }, { skill: 'Teamwork', weight: 1, priority: 'medium' }], aptitudeTopics: [{ topic: 'Logical Reasoning', weight: 2, priority: 'high' }, { topic: 'Verbal Ability', weight: 2, priority: 'high' }, { topic: 'Attention to Detail', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'Cognitive Assessment', pattern: 'Aptitude + Communication + Attention', focusAreas: ['Logical Reasoning', 'Verbal', 'Attention to Detail'], sampleQuestions: ['Identify the error in the sentence.', 'Solve the logical puzzle.'] }, { roundName: 'Technical Interview', pattern: 'Programming + SQL + CS Basics', focusAreas: ['Coding basics', 'OOP', 'SQL queries'], sampleQuestions: ['Write a SQL query to find the second highest salary.'] }, { roundName: 'HR Interview', pattern: 'Behavioral and Cultural Fit', focusAreas: ['Values', 'Growth mindset', 'Communication'], sampleQuestions: ['Describe a challenge you overcame.', 'What motivates you?'] }] },
  { companyName: 'Cognizant', role: 'Programmer Analyst', domain: 'Software Engineering', requiredSkills: [{ skill: 'Java', weight: 2, priority: 'high' }, { skill: 'SQL', weight: 2, priority: 'high' }, { skill: 'Communication', weight: 1, priority: 'medium' }, { skill: 'Problem Solving', weight: 2, priority: 'high' }, { skill: 'OS Concepts', weight: 1, priority: 'medium' }], aptitudeTopics: [{ topic: 'Quantitative Aptitude', weight: 2, priority: 'high' }, { topic: 'Logical Reasoning', weight: 2, priority: 'high' }, { topic: 'Verbal Ability', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'GenC Assessment', pattern: 'Aptitude + Technical + Coding', focusAreas: ['Quant', 'Reasoning', 'Coding basics'], sampleQuestions: ['What is the output of this code snippet?', 'Find the next term in the series.'] }, { roundName: 'Technical Interview', pattern: 'Java + SQL + OS', focusAreas: ['Java OOP', 'SQL queries', 'Process management'], sampleQuestions: ['Explain inheritance in Java.', 'Write a query with GROUP BY.'] }, { roundName: 'HR Interview', pattern: 'Behavioral + Motivation', focusAreas: ['Why Cognizant', 'Team experiences', 'Future goals'], sampleQuestions: ['Why should we hire you?'] }] },
  { companyName: 'Capgemini', role: 'Software Engineer', domain: 'Software Engineering', requiredSkills: [{ skill: 'Programming Basics', weight: 2, priority: 'high' }, { skill: 'Pseudocode', weight: 2, priority: 'high' }, { skill: 'Communication', weight: 2, priority: 'high' }, { skill: 'SQL', weight: 1, priority: 'medium' }, { skill: 'Analytical Thinking', weight: 1, priority: 'medium' }], aptitudeTopics: [{ topic: 'Pseudocode', weight: 2, priority: 'high' }, { topic: 'Logical Reasoning', weight: 2, priority: 'high' }, { topic: 'Behavioral Questions', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'Written Test', pattern: 'Pseudocode + Aptitude + Essay', focusAreas: ['Pseudocode tracing', 'Logical Reasoning', 'Written communication'], sampleQuestions: ['Trace the output of this pseudocode.', 'Write a short essay on teamwork.'] }, { roundName: 'Technical Interview', pattern: 'Programming + CS Concepts', focusAreas: ['Coding basics', 'DBMS', 'OOP'], sampleQuestions: ['Explain ACID properties.', 'Write a simple sorting algorithm.'] }, { roundName: 'HR Interview', pattern: 'Values and Fit', focusAreas: ['Motivation', 'Learning', 'Communication'], sampleQuestions: ['What are your career aspirations?'] }] },
  { companyName: 'LTIMindtree', role: 'Software Engineer', domain: 'Software Engineering', requiredSkills: [{ skill: 'Java', weight: 2, priority: 'high' }, { skill: 'DSA', weight: 2, priority: 'high' }, { skill: 'SQL', weight: 2, priority: 'high' }, { skill: 'OS and Networks', weight: 1, priority: 'medium' }, { skill: 'Problem Solving', weight: 2, priority: 'high' }], aptitudeTopics: [{ topic: 'Quantitative Aptitude', weight: 2, priority: 'high' }, { topic: 'Logical Reasoning', weight: 2, priority: 'high' }, { topic: 'Verbal Ability', weight: 1, priority: 'medium' }], interviewPatterns: [{ roundName: 'Online Test', pattern: 'Aptitude + Technical MCQs + Coding', focusAreas: ['Quant', 'Technical MCQs', 'Coding'], sampleQuestions: ['Implement a stack using an array.'] }, { roundName: 'Technical Interview 1', pattern: 'DSA + Java + SQL', focusAreas: ['Linked lists', 'Java OOP', 'SQL queries'], sampleQuestions: ['Reverse a linked list.', 'Explain JOIN types.'] }, { roundName: 'Technical Interview 2 / HR', pattern: 'Projects + Behavioral', focusAreas: ['Project depth', 'Problem-solving mindset'], sampleQuestions: ['Describe your final year project.', 'How do you handle pressure?'] }] },
];

const PRACTICE_CATEGORY_LIBRARY = {
  'Quantitative Aptitude': [
    { topic: 'Percentages', type: 'mcq', prompt: 'A product is sold for ₹540 after a 10% discount. What is its marked price?', options: ['₹600', '₹594', '₹550', '₹610'], answer: 'A', explanation: 'Marked price = selling price / (1 - discount) = 540 / 0.9 = ₹600.', difficulty: 'easy', marks: 1 },
    { topic: 'Profit and Loss', type: 'mcq', prompt: 'A shopkeeper buys an item for ₹300 and sells it for ₹345. What is the profit percentage?', options: ['10%', '12%', '15%', '20%'], answer: 'C', explanation: 'Profit = 45; profit % = 45/300 × 100 = 15%.', difficulty: 'easy', marks: 1 },
    { topic: 'Time and Work', type: 'mcq', prompt: 'A can complete a task in 12 days, B in 18 days. Working together, how many days do they take?', options: ['7.2 days', '8.0 days', '7.5 days', '9.0 days'], answer: 'A', explanation: 'Combined rate = 1/12 + 1/18 = 5/36; time = 36/5 = 7.2 days.', difficulty: 'medium', marks: 1 },
    { topic: 'Speed and Distance', type: 'mcq', prompt: 'A cyclist travels 60 km in 3 hours. What is the average speed?', options: ['15 km/h', '18 km/h', '20 km/h', '22 km/h'], answer: 'C', explanation: 'Speed = distance / time = 60 / 3 = 20 km/h.', difficulty: 'easy', marks: 1 },
    { topic: 'Averages', type: 'mcq', prompt: 'The average of 4 numbers is 25. If one number is 30, what is the average of the remaining three?', options: ['20', '21', '23', '24'], answer: 'C', explanation: 'Total = 100; remaining total = 70; average = 70/3 ≈ 23.3, closest valid option is 23.', difficulty: 'medium', marks: 1 },
  ],
  'Logical Reasoning': [
    { topic: 'Number Series', type: 'mcq', prompt: 'Find the next number: 3, 6, 12, 24, ?', options: ['30', '36', '48', '72'], answer: 'C', explanation: 'Each term doubles; 24 × 2 = 48.', difficulty: 'easy', marks: 1 },
    { topic: 'Blood Relations', type: 'mcq', prompt: 'A is the father of B. C is the daughter of B. How is A related to C?', options: ['Brother', 'Father', 'Grandfather', 'Uncle'], answer: 'C', explanation: 'A is the father of B and grandfather of C.', difficulty: 'medium', marks: 1 },
    { topic: 'Directions', type: 'mcq', prompt: 'A person walks north 10 m, turns east, then walks 10 m. Which direction is he facing now?', options: ['North', 'East', 'South', 'West'], answer: 'B', explanation: 'The last moving direction after turning east is east.', difficulty: 'easy', marks: 1 },
    { topic: 'Coding Decoding', type: 'mcq', prompt: 'If CAT is coded as DBU, what is DOG coded as?', options: ['EPH', 'EOH', 'EPG', 'FPH'], answer: 'A', explanation: 'Each letter shifts +1 forward in alphabet.', difficulty: 'medium', marks: 1 },
    { topic: 'Seating Arrangement', type: 'mcq', prompt: 'A, B, C, D sit in a row. B is left of D but not at the ends. Who is at the leftmost?', options: ['A', 'B', 'C', 'D'], answer: 'A', explanation: 'Given the pattern, A can occupy the leftmost with B, C, D arranged accordingly.', difficulty: 'hard', marks: 1 },
  ],
  'Verbal Ability': [
    { topic: 'Grammar', type: 'mcq', prompt: 'Choose the correct sentence.', options: ['She don’t know the answer.', 'She does not knows the answer.', 'She does not know the answer.', 'She not knows the answer.'], answer: 'C', explanation: 'The verb agrees with third person singular in the present tense.', difficulty: 'easy', marks: 1 },
    { topic: 'Sentence Completion', type: 'mcq', prompt: 'Despite the heavy rain, the match continued ____ the stadium was flooded.', options: ['because', 'although', 'while', 'unless'], answer: 'B', explanation: 'The sentence introduces contrast, so “although” is suitable.', difficulty: 'medium', marks: 1 },
    { topic: 'Vocabulary', type: 'mcq', prompt: 'Choose the synonym of “fragile”.', options: ['Strong', 'Delicate', 'Sharp', 'Rigid'], answer: 'B', explanation: 'Fragile means easily broken; delicate is the closest synonym.', difficulty: 'easy', marks: 1 },
    { topic: 'Error Spotting', type: 'mcq', prompt: 'Identify the error: “The data are being processed carefully.”', options: ['The', 'are', 'processed', 'carefully'], answer: 'B', explanation: '“Data” is treated as plural in this construction, so “are” is correct.', difficulty: 'medium', marks: 1 },
    { topic: 'Reading Comprehension', type: 'subjective', prompt: 'Read the sentence: “The new system was implemented to reduce manual errors and speed up approval cycles.” Briefly explain the purpose of the system.', answer: 'The purpose is to minimize mistakes and make approvals faster.', explanation: 'The system is designed for efficiency and accuracy, not just automation.', difficulty: 'medium', marks: 2 },
  ],
  'Technical MCQs': [
    { topic: 'JavaScript', type: 'mcq', prompt: 'Which keyword creates a block-scoped variable?', options: ['var', 'let', 'const', 'function'], answer: 'B', explanation: 'let is block-scoped; const is also block-scoped but not reassignable.', difficulty: 'easy', marks: 1 },
    { topic: 'OOP', type: 'mcq', prompt: 'Which concept means that a class can take many forms?', options: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'], answer: 'B', explanation: 'Polymorphism allows a common interface to behave differently depending on the object.', difficulty: 'medium', marks: 1 },
    { topic: 'DBMS', type: 'mcq', prompt: 'Which key uniquely identifies a row in a table?', options: ['Foreign key', 'Candidate key', 'Primary key', 'Alternate key'], answer: 'C', explanation: 'A primary key uniquely identifies each row in a table.', difficulty: 'easy', marks: 1 },
    { topic: 'Operating Systems', type: 'mcq', prompt: 'Which scheduling algorithm gives each process a fixed time slice?', options: ['FCFS', 'Round Robin', 'Priority', 'SJF'], answer: 'B', explanation: 'Round Robin allocates each process a fixed quantum in circular order.', difficulty: 'medium', marks: 1 },
    { topic: 'Computer Networks', type: 'mcq', prompt: 'Which layer is responsible for end-to-end data delivery?', options: ['Data Link', 'Network', 'Transport', 'Physical'], answer: 'C', explanation: 'The transport layer handles end-to-end communication and reliability.', difficulty: 'medium', marks: 1 },
  ],
  'Programming Fundamentals': [
    { topic: 'Arrays', type: 'mcq', prompt: 'What is the time complexity of linear search in an array of n elements?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 'C', explanation: 'It may need to inspect every element in the worst case.', difficulty: 'easy', marks: 1 },
    { topic: 'Loops', type: 'pseudocode', prompt: 'What is the output of the pseudocode below?\nfor i = 1 to 5\n  print i * 2', options: ['2 4 6 8 10', '1 2 3 4 5', '2 3 4 5 6', '1 4 9 16 25'], answer: 'A', explanation: 'The loop prints each value multiplied by 2.', difficulty: 'easy', marks: 1 },
    { topic: 'Functions', type: 'mcq', prompt: 'A function that calls itself is known as', options: ['Recursive function', 'Static function', 'Inline function', 'Virtual function'], answer: 'A', explanation: 'Recursion is when a function calls itself to solve smaller instances.', difficulty: 'easy', marks: 1 },
    { topic: 'Strings', type: 'mcq', prompt: 'Which operation finds the length of a string?', options: ['split()', 'length', 'slice()', 'indexOf()'], answer: 'B', explanation: 'length returns the number of characters in a string.', difficulty: 'easy', marks: 1 },
    { topic: 'Conditions', type: 'subjective', prompt: 'Explain the difference between if and else if in decision-making logic.', answer: 'if checks one condition; else if checks additional conditions only when the earlier ones fail.', explanation: 'They are used for branching when multiple mutually exclusive cases exist.', difficulty: 'medium', marks: 2 },
  ],
  'Pseudocode': [
    { topic: 'Nesting', type: 'pseudocode', prompt: 'Predict the output:\nif x > 5 then\n  if x > 10 then\n    print "high"\n  else\n    print "mid"\nelse\n  print "low"', options: ['high', 'mid', 'low', 'error'], answer: 'B', explanation: 'The value is >5 but not >10, so the inner else executes.', difficulty: 'medium', marks: 1 },
    { topic: 'Loops', type: 'pseudocode', prompt: 'What does the loop print when n = 3?\nfor i = 1 to n\n  print i * i', options: ['1 2 3', '1 4 9', '1 3 6', '3 6 9'], answer: 'B', explanation: 'It prints the square of each value from 1 to 3.', difficulty: 'easy', marks: 1 },
    { topic: 'Arrays', type: 'mcq', prompt: 'Which array operation accesses the current value while iterating?', options: ['break', 'continue', 'index', 'append'], answer: 'C', explanation: 'Index is used to identify the current element position in an array.', difficulty: 'medium', marks: 1 },
    { topic: 'Functions', type: 'subjective', prompt: 'Explain why functions help in code reuse.', answer: 'Functions encapsulate logic so that the same code can be reused without duplication.', explanation: 'They reduce repetition and improve maintainability.', difficulty: 'easy', marks: 2 },
    { topic: 'Recursion', type: 'mcq', prompt: 'Recursion stops when it reaches the', options: ['base case', 'loop', 'exit statement', 'array bound'], answer: 'A', explanation: 'A base case prevents infinite recursion.', difficulty: 'medium', marks: 1 },
  ],
  'Coding Problems': [
    { topic: 'Arrays', type: 'coding', prompt: 'Given an array of integers, find the sum of all positive elements.', answer: 'Use a loop and add only values greater than zero.', explanation: 'This is a common array filtering task; positive values are aggregated separately.', difficulty: 'easy', marks: 3, sampleInput: '[-2, 3, 5, -1, 8]', sampleOutput: '16', constraints: '1 <= n <= 1000' },
    { topic: 'Strings', type: 'coding', prompt: 'Check whether a string is a palindrome without using reverse functions.', answer: 'Compare characters from both ends until the middle.', explanation: 'This works by checking symmetry of the string.', difficulty: 'medium', marks: 3, sampleInput: 'madam', sampleOutput: 'true', constraints: 'Length up to 1000' },
    { topic: 'Sorting', type: 'coding', prompt: 'Sort an array in ascending order using any in-place algorithm.', answer: 'Use insertion sort or selection sort.', explanation: 'A sorting algorithm arranges the data in ascending order.', difficulty: 'medium', marks: 3, sampleInput: '[7, 2, 9, 1]', sampleOutput: '[1, 2, 7, 9]', constraints: '1 <= n <= 1000' },
    { topic: 'Hashing', type: 'coding', prompt: 'Find whether a number appears more than once in an array.', answer: 'Use a set or frequency map.', explanation: 'A frequency map gives O(n) detection.', difficulty: 'medium', marks: 3 },
    { topic: 'Loops', type: 'coding', prompt: 'Print the first 10 even numbers.', answer: 'Iterate from 2 to 20 skipping odd numbers.', explanation: 'Even numbers follow a simple pattern with a step of 2.', difficulty: 'easy', marks: 3 },
  ],
  'SQL and DBMS': [
    { topic: 'SQL Basics', type: 'sql', prompt: 'Which SQL clause filters rows before grouping?', options: ['HAVING', 'GROUP BY', 'WHERE', 'ORDER BY'], answer: 'C', explanation: 'WHERE filters rows before aggregation.', difficulty: 'easy', marks: 1 },
    { topic: 'Joins', type: 'sql', prompt: 'Which join returns rows from both tables with matching values?', options: ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL OUTER JOIN'], answer: 'C', explanation: 'INNER JOIN only returns matching rows in both tables.', difficulty: 'medium', marks: 1 },
    { topic: 'Aggregation', type: 'sql', prompt: 'Which function returns the number of rows matching a condition?', options: ['SUM()', 'AVERAGE()', 'COUNT()', 'MIN()'], answer: 'C', explanation: 'COUNT() counts the number of rows or non-null values.', difficulty: 'easy', marks: 1 },
    { topic: 'Normalization', type: 'subjective', prompt: 'Explain the purpose of database normalization.', answer: 'Normalization reduces redundancy and improves data integrity through organized tables.', explanation: 'It minimizes duplication and helps maintain consistency across the database.', difficulty: 'medium', marks: 2 },
    { topic: 'Subqueries', type: 'sql', prompt: 'A subquery is nested inside a __ clause.', options: ['SELECT', 'WHERE', 'FROM', 'ALL'], answer: 'B', explanation: 'Subqueries commonly appear in WHERE conditions to filter results dynamically.', difficulty: 'medium', marks: 1 },
  ],
  'Operating Systems': [
    { topic: 'Processes', type: 'mcq', prompt: 'A process in execution is called a', options: ['Program', 'Thread', 'Job', 'Process'], answer: 'D', explanation: 'A process is an executing instance of a program.', difficulty: 'easy', marks: 1 },
    { topic: 'Memory', type: 'mcq', prompt: 'Which memory management technique allocates contiguous blocks?', options: ['Paging', 'Segmentation', 'Virtual memory', 'Cache'], answer: 'B', explanation: 'Segmentation uses variable-length segments, typically contiguous in memory.', difficulty: 'medium', marks: 1 },
    { topic: 'Scheduling', type: 'mcq', prompt: 'Which scheduler decides which ready process enters the CPU?', options: ['Long-term', 'Short-term', 'Medium-term', 'Dispatcher'], answer: 'B', explanation: 'The short-term scheduler selects the next process for execution.', difficulty: 'medium', marks: 1 },
    { topic: 'Deadlocks', type: 'subjective', prompt: 'Explain briefly why deadlock prevention is important in an operating system.', answer: 'It avoids a state where processes are blocked forever and system throughput stalls.', explanation: 'Deadlocks can freeze the system and make resources unreachable.', difficulty: 'medium', marks: 2 },
    { topic: 'File Systems', type: 'mcq', prompt: 'Which component maps logical file names to physical storage?', options: ['Kernel', 'File system', 'Compiler', 'Debugger'], answer: 'B', explanation: 'The file system manages file name mapping and storage structure.', difficulty: 'easy', marks: 1 },
  ],
  'Computer Networks': [
    { topic: 'TCP/IP', type: 'mcq', prompt: 'Which protocol provides reliable data transfer?', options: ['UDP', 'TCP', 'IP', 'FTP'], answer: 'B', explanation: 'TCP provides connection-oriented, reliable delivery with sequencing and acknowledgements.', difficulty: 'easy', marks: 1 },
    { topic: 'DNS', type: 'mcq', prompt: 'DNS translates domain names to', options: ['IP addresses', 'MAC addresses', 'URLs', 'Ports'], answer: 'A', explanation: 'DNS resolves human-readable names to IP addresses used on the network.', difficulty: 'easy', marks: 1 },
    { topic: 'OSI', type: 'mcq', prompt: 'Which OSI layer is responsible for routing?', options: ['Physical', 'Data Link', 'Network', 'Transport'], answer: 'C', explanation: 'The network layer handles logical addressing and routing between networks.', difficulty: 'medium', marks: 1 },
    { topic: 'Subnetting', type: 'subjective', prompt: 'Explain why subnetting is useful in large networks.', answer: 'It reduces traffic, improves routing efficiency, and prevents broadcast storms by dividing a network into smaller segments.', explanation: 'Subnetting helps organizations manage large IP spaces and isolate traffic.', difficulty: 'medium', marks: 2 },
    { topic: 'HTTP', type: 'mcq', prompt: 'Which method is used to fetch a resource from a web server?', options: ['POST', 'PUT', 'GET', 'DELETE'], answer: 'C', explanation: 'GET requests data from a resource without modifying it.', difficulty: 'easy', marks: 1 },
  ],
  'OOP': [
    { topic: 'Inheritance', type: 'mcq', prompt: 'Which feature allows a child class to reuse code from a parent class?', options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Aggregation'], answer: 'B', explanation: 'Inheritance enables reuse and extension of an existing class.', difficulty: 'easy', marks: 1 },
    { topic: 'Encapsulation', type: 'subjective', prompt: 'How does encapsulation improve software design?', answer: 'It hides internal state and exposes only required methods, reducing unintended interference and improving maintainability.', explanation: 'Encapsulation helps keep objects safe and predictable.', difficulty: 'medium', marks: 2 },
    { topic: 'Abstraction', type: 'mcq', prompt: 'Which principle focuses on hiding complex implementation details?', options: ['Inheritance', 'Abstraction', 'Polymorphism', 'Composition'], answer: 'B', explanation: 'Abstraction emphasizes exposing only relevant details while hiding internal complexity.', difficulty: 'easy', marks: 1 },
    { topic: 'Polymorphism', type: 'mcq', prompt: 'Method overloading is an example of', options: ['Static polymorphism', 'Dynamic polymorphism', 'Compilation error', 'Data hiding'], answer: 'A', explanation: 'Method overloading is resolved at compile time and is a form of static polymorphism.', difficulty: 'medium', marks: 1 },
    { topic: 'Classes', type: 'subjective', prompt: 'Explain why classes are useful in object-oriented design.', answer: 'Classes model real-world entities and provide reusable blueprints with state and behavior.', explanation: 'They promote modularity and consistency across the application.', difficulty: 'easy', marks: 2 },
  ],
  'Technical Interview Preparation': [
    { topic: 'Self Introduction', type: 'subjective', prompt: 'How would you introduce yourself in a fresher interview in under 60 seconds?', answer: 'Mention your name, skills, project work, and motivation for the role.', explanation: 'A strong introduction is brief, relevant, and confident.', difficulty: 'easy', marks: 2 },
    { topic: 'Project Discussion', type: 'subjective', prompt: 'Describe a project you worked on and explain the key challenges you solved.', answer: 'Discuss the problem, your approach, tools used, and the result or impact.', explanation: 'Interviewers look for ownership, problem solving, and clarity.', difficulty: 'medium', marks: 2 },
    { topic: 'Problem Solving', type: 'subjective', prompt: 'Explain a time you broke down a complex problem into smaller steps.', answer: 'Outline the issue, divide it into manageable tasks, and explain the method used to solve it.', explanation: 'This demonstrates analytical thinking and planning.', difficulty: 'medium', marks: 2 },
    { topic: 'Behavioral', type: 'subjective', prompt: 'Describe a time you worked in a team and handled a disagreement.', answer: 'Use the STAR format: situation, task, action, result.', explanation: 'A structured response shows maturity and teamwork.', difficulty: 'medium', marks: 2 },
    { topic: 'Communication', type: 'subjective', prompt: 'How do you explain a technical idea to a non-technical audience?', answer: 'Use simple language, analogies, and focus on impact instead of jargon.', explanation: 'Good communication reduces confusion and builds trust.', difficulty: 'easy', marks: 2 },
  ],
};

function buildPracticeQuestionSet(companyName, category, setNumber, questionsPerSet = 20) {
  // Load from QUESTION_BANK (MongoDB-backed) or fall back to PRACTICE_CATEGORY_LIBRARY for compatibility
  const bankList = (typeof QUESTION_BANK !== 'undefined' && QUESTION_BANK && QUESTION_BANK[category]) ? QUESTION_BANK[category] : (PRACTICE_CATEGORY_LIBRARY[category] || []);
  const baseList = bankList.length > 0 ? bankList : (PRACTICE_CATEGORY_LIBRARY[category] || []);

  if (!baseList.length) return [];

  // Deterministically pick different slices per set so each set has unique questions
  const totalAvailable = baseList.length;
  const sliceSize = Math.min(questionsPerSet, totalAvailable);
  // Offset by setNumber so Set 1, 2, 3... pick different windows
  const offset = ((setNumber - 1) * sliceSize) % totalAvailable;

  const selected = [];
  for (let i = 0; i < sliceSize; i++) {
    selected.push(baseList[(offset + i) % totalAvailable]);
  }

  return selected.map((question, index) => ({
    questionId: `${companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-s${setNumber}-${index + 1}`,
    category,
    topic: question.topic || category,
    type: question.type || 'mcq',
    prompt: (typeof question.prompt === 'string' ? question.prompt : '').replace('{company}', companyName).replace('{set}', String(setNumber)),
    options: Array.isArray(question.options) ? question.options : [],
    answer: question.answer || '',
    explanation: question.explanation || '',
    difficulty: question.difficulty || 'medium',
    marks: Number(question.marks) || 1,
    sampleInput: question.sampleInput || '',
    sampleOutput: question.sampleOutput || '',
    constraints: question.constraints || '',
    codeTemplate: question.codeTemplate || '',
  }));
}

async function ensurePracticeDataSeed() {
  const existingSets = await CompanyPracticeSet.countDocuments();
  if (existingSets > 0) return;

  const companies = await CompanyPrep.find().lean();
  if (!companies.length) {
    const companyDocs = DEFAULT_COMPANY_PREP_PROFILES.map((company) => normalizeCompanyPrepInput(company));
    await CompanyPrep.insertMany(companyDocs);
  }

  const seededCompanies = await CompanyPrep.find().lean();
  // Use QUESTION_BANK categories if available, otherwise fall back
  const bankCategories = (typeof QUESTION_BANK !== 'undefined' && QUESTION_BANK) ? Object.keys(QUESTION_BANK) : Object.keys(PRACTICE_CATEGORY_LIBRARY);
  const categories = bankCategories.length > 0 ? bankCategories : Object.keys(PRACTICE_CATEGORY_LIBRARY);
  const SETS_PER_CATEGORY = Number(process.env.SETS_PER_CATEGORY) || 5;
  const QUESTIONS_PER_SET = Number(process.env.QUESTIONS_PER_SET) || 20;
  const practiceSets = [];

  for (const company of seededCompanies) {
    for (const category of categories) {
      for (let setNumber = 1; setNumber <= SETS_PER_CATEGORY; setNumber += 1) {
        const questions = buildPracticeQuestionSet(company.companyName, category, setNumber, QUESTIONS_PER_SET);
        if (!questions.length) continue;
        const timeLimit = category === 'Coding Problems' ? 45 : category === 'SQL and DBMS' ? 30 : 25;
        practiceSets.push({
          companyId: company._id,
          category,
          setNumber,
          title: `${company.companyName} \u2022 ${category} \u2022 Set ${setNumber}`,
          instructions: `This set contains ${questions.length} ${category} questions. Answer each question carefully. For MCQ, select the best option. For open-ended or coding questions, write your answer in the text area. You may mark questions for review and return to them before final submission. Only submitted attempts are recorded. Good luck!`,
          questionCount: questions.length,
          timeLimitMinutes: timeLimit,
          published: true,
          questions,
        });
      }
    }
  }

  if (practiceSets.length) {
    for (let i = 0; i < practiceSets.length; i += 25) {
      try {
        await CompanyPracticeSet.insertMany(practiceSets.slice(i, i + 25), { ordered: false });
      } catch (err) {
        // Continue if duplicate or transient
      }
    }
  }
  console.log(`Practice data seeded: ${seededCompanies.length} companies, ${practiceSets.length} sets.`);
}

async function ensureBaseDataSeed() {
  // Clear old students and applications to refresh with real CSD master DB
  const existingSample = await User.findOne({ email: 'student1@demo.college.edu' });
  if (existingSample || (await User.countDocuments({ role: 'student' })) === 0) {
    await User.deleteMany({ role: 'student' });
    await Application.deleteMany({});
    console.log('Cleared previous sample student data from DB.');
  }

  const studentCount = await User.countDocuments({ role: 'student' });
  if (studentCount === 0) {
    const password = await bcrypt.hash(process.env.SEED_PASSWORD || 'Placement@123', 12);
    for (const s of students) {
      const { id, ...data } = s;
      await User.updateOne(
        { regNo: s.regNo },
        { $set: { ...data, password } },
        { upsert: true }
      );
    }
    const adminPassword = await bcrypt.hash(process.env.SEED_PASSWORD || 'Placement@123', 12);
    await User.updateOne(
      { email: seedAdmin.email },
      { $set: { password: adminPassword, role: 'admin' }, $setOnInsert: { name: seedAdmin.name, email: seedAdmin.email, department: 'Placement Cell' } },
      { upsert: true }
    );
    for (const c of companies) {
      const { id, ...data } = c;
      await Drive.updateOne(
        { $or: [{ seedId: id }, { name: c.name }] },
        { $set: { ...data, seedId: id } },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`Seeded ${students.length} CSD class students and coordinator from Master DB.`);
  } else {
    const adminPassword = await bcrypt.hash(process.env.SEED_PASSWORD || 'Placement@123', 12);
    await User.updateOne(
      { email: seedAdmin.email },
      { $set: { password: adminPassword, role: 'admin' }, $setOnInsert: { name: seedAdmin.name, email: seedAdmin.email, department: 'Placement Cell' } },
      { upsert: true }
    );
  }
  const materialCount = await Material.countDocuments();
  if (materialCount === 0) {
    for (const m of [...handbookMaterials, ...materialsSeed]) {
      const { id, ...data } = m;
      await Material.updateOne(
        { seedId: id },
        { $setOnInsert: { ...data, seedId: id } },
        { upsert: true }
      );
    }
    console.log(`Seeded ${handbookMaterials.length + materialsSeed.length} study materials and handbooks.`);
  }
}

const mongoOptions = {
  family: 4,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 3000,
};

async function ensureMongoUri(){
 const configured=process.env.MONGODB_URI?.trim();
 if(configured && process.env.MONGODB_USE_MEMORY !== 'true'){
   try {
     await mongoose.connect(configured, mongoOptions);
     console.log('Connected to persistent MongoDB at ' + configured.replace(/:[^:@]+@/, ':****@'));
     return configured;
   } catch(e) {
     console.warn('Could not connect to MongoDB (' + e.message + '). Using embedded MongoMemoryServer.');
   }
 }
 const candidateBin = process.env.MONGOMS_SYSTEM_BINARY || path.join(process.env.USERPROFILE || '', '.cache', 'mongodb-binaries', 'mongodb-win32-x86_64-windows-7.0.14', 'bin', 'mongod.exe');
 const hasSysBin = fs.existsSync(candidateBin);
 if (hasSysBin) {
   process.env.MONGOMS_SYSTEM_BINARY = candidateBin;
 }
 const memory=await MongoMemoryServer.create({binary: hasSysBin ? { systemBinary: candidateBin, version: '7.0.14' } : { version: '7.0.14' }});
 process.env.MONGODB_URI=memory.getUri('placement_path');
 console.log('Using embedded MongoDB memory server for local development.', process.env.MONGODB_URI);
 return process.env.MONGODB_URI;
}
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw Error('Set a JWT_SECRET of at least 32 characters in .env');
const app=express();
const allowedOrigins = new Set([
  'http://localhost:4173',
  'http://localhost:4174',
  'http://localhost:4175',
  process.env.CLIENT_ORIGIN,
].filter(Boolean));
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json({limit:'4mb'}));const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);const loginLimit=rateLimit({windowMs:15*60*1000,limit:30});const token=u=>jwt.sign({sub:u.id},process.env.JWT_SECRET,{expiresIn:'8h'});
app.get('/api/health',(req,res)=>res.json({ok:true}));app.post('/api/auth/signup',loginLimit,wrap(async(req,res)=>{const{name,email,password,regNo,department}=req.body;if(typeof password!=='string'||password.length<8||!name||!/^\S+@\S+\.\S+$/.test(email)||!/^\d{14}$/.test(regNo))return res.status(400).json({message:'Use a valid name, email, 14-digit register number and password of at least 8 characters.'});const u=await User.create({name,email:email.toLowerCase(),password:await bcrypt.hash(password,12),regNo,department,role:'student'});res.status(201).json({user:u,token:token(u)})}));
app.post('/api/auth/login',loginLimit,wrap(async(req,res)=>{const{identifier,password}=req.body;if(typeof identifier!=='string'||typeof password!=='string')return res.status(400).json({message:'Enter your credentials.'});const u=await User.findOne({$or:[{regNo:identifier},{email:identifier.toLowerCase()}]}).select('+password');if(!u||!await bcrypt.compare(password,u.password))return res.status(401).json({message:'Invalid credentials.'});res.json({user:u,token:token(u)})}));
app.get('/api/content',wrap(async(req,res)=>res.json(mergeContent((await Content.findOne({key:'site'}))?.value))));
app.use('/api',wrap(async(req,res,next)=>{try{const payload=jwt.verify((req.headers.authorization||'').replace(/^Bearer /,''),process.env.JWT_SECRET);req.user=await User.findById(payload.sub);if(!req.user)throw Error();next()}catch{return res.status(401).json({message:'Please sign in again.'})}}));
const admin=(req,res,next)=>req.user.role==='admin'?next():res.status(403).json({message:'Coordinator access required.'});

app.get('/api/company-prep',wrap(async(req,res)=>{
  const companies = await CompanyPrep.find().sort({ companyName: 1 });
  res.json(companies);
}));

app.get('/api/company-prep/:companyId/sets',wrap(async(req,res)=>{
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });
  const sets = await CompanyPracticeSet.find({ companyId: company._id }).sort({ category: 1, setNumber: 1 }).lean();
  const byCategory = new Map();
  for (const set of sets) {
    const key = set.category;
    const current = byCategory.get(key) || [];
    current.push({ _id: set._id, setNumber: set.setNumber, title: set.title, questionCount: set.questionCount, published: set.published, category: set.category });
    byCategory.set(key, current);
  }
  res.json({ company, categories: Array.from(byCategory.entries()).map(([category, items]) => ({ category, sets: items })) });
}));

app.get('/api/company-prep/:companyId/sets/:setId',wrap(async(req,res)=>{
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });
  const set = await CompanyPracticeSet.findOne({ _id: req.params.setId, companyId: company._id }).lean();
  if (!set) return res.status(404).json({ message: 'Practice set not found.' });
  res.json({ company, set: { ...set, questions: set.questions.map((question) => ({ ...question, options: Array.isArray(question.options) ? question.options : [] })) } });
}));

app.post('/api/company-prep/:companyId/sets/:setId/attempt',wrap(async(req,res)=>{
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });

  const set = await CompanyPracticeSet.findOne({ _id: req.params.setId, companyId: company._id });
  if (!set) return res.status(404).json({ message: 'Practice set not found.' });

  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  const answerMap = new Map(answers.map((answer) => [String(answer.questionId), answer]));
  const questionBank = set.questions || [];

  let score = 0;
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  const weakTopics = new Set();
  const evaluation = [];

  for (const question of questionBank) {
    const answer = answerMap.get(String(question.questionId)) || {};
    const selectedOption = String(answer.selectedOption || '').trim();
    const textAnswer = String(answer.textAnswer || '').trim();
    const normalizedAnswer = selectedOption || textAnswer;
    const isCorrect = question.type === 'mcq' || question.type === 'pseudocode' || question.type === 'sql'
      ? String(question.answer).trim().toLowerCase() === String(normalizedAnswer).trim().toLowerCase()
      : Boolean(normalizedAnswer);

    if (!normalizedAnswer) unanswered += 1;
    else if (isCorrect) { correct += 1; score += Number(question.marks || 1); }
    else { incorrect += 1; weakTopics.add(question.topic || question.category); }

    evaluation.push({
      questionId: question.questionId,
      type: question.type,
      prompt: question.prompt,
      topic: question.topic || question.category,
      isCorrect,
      selectedOption: selectedOption || '',
      textAnswer: textAnswer || '',
      answer: question.answer || '',
      explanation: question.explanation || '',
      marks: Number(question.marks || 1),
    });
  }

  const totalMarks = questionBank.reduce((sum, question) => sum + Number(question.marks || 1), 0);
  const percentage = totalMarks ? Math.round((score / totalMarks) * 100) : 0;
  const attempt = await CompanyPracticeAttempt.create({
    userId: req.user.id,
    companyId: company._id,
    setId: set._id,
    category: set.category,
    status: 'submitted',
    timeLimitMinutes: Number(req.body.timeLimitMinutes || 30),
    timeTakenSeconds: Number(req.body.timeTakenSeconds || 0),
    score,
    totalMarks,
    percentage,
    correctCount: correct,
    incorrectCount: incorrect,
    unansweredCount: unanswered,
    weakTopics: [...weakTopics],
    answers: questionBank.map((question) => {
      const answer = answerMap.get(String(question.questionId)) || {};
      const selectedOption = String(answer.selectedOption || '').trim();
      const textAnswer = String(answer.textAnswer || '').trim();
      const normalizedAnswer = selectedOption || textAnswer;
      const isCorrect = question.type === 'mcq' || question.type === 'pseudocode' || question.type === 'sql'
        ? String(question.answer).trim().toLowerCase() === String(normalizedAnswer).trim().toLowerCase()
        : Boolean(normalizedAnswer);
      return {
        questionId: question.questionId,
        selectedOption,
        textAnswer,
        markForReview: Boolean(answer.markForReview),
        isCorrect,
        pointsAwarded: isCorrect ? Number(question.marks || 1) : 0,
      };
    }),
    review: { score, totalMarks, percentage, evaluation },
  });

  res.status(201).json({
    attempt: attempt.toObject(),
    summary: {
      score,
      totalMarks,
      percentage,
      correctCount: correct,
      incorrectCount: incorrect,
      unansweredCount: unanswered,
      weakTopics: [...weakTopics],
      evaluation,
    },
  });
}));

app.post('/api/company-prep',admin,wrap(async(req,res)=>{
  const payload = normalizeCompanyPrepInput(req.body);
  const company = await CompanyPrep.create(payload);
  res.status(201).json(company);
}));

app.patch('/api/company-prep/:companyId',admin,wrap(async(req,res)=>{
  const current = await CompanyPrep.findById(req.params.companyId);
  if (!current) return res.status(404).json({ message: 'Company prep profile not found.' });
  const payload = normalizeCompanyPrepInput({ ...current.toObject(), ...req.body });
  const company = await CompanyPrep.findByIdAndUpdate(req.params.companyId, { $set: payload }, { new: true, runValidators: true });
  res.json(company);
}));

app.delete('/api/company-prep/:companyId',admin,wrap(async(req,res)=>{
  const company = await CompanyPrep.findByIdAndDelete(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company prep profile not found.' });
  res.json({ ok: true });
}));

app.post('/api/company-prep/:companyId/materials', admin, wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company prep profile not found.' });

  const { title, filename, fileType, fileData, fileSize } = req.body;
  if (!title || !fileData) return res.status(400).json({ message: 'Title and file data are required.' });

  const ext = String(filename || '').split('.').pop().toLowerCase();
  const allowedExts = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'csv', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];
  if (filename && !allowedExts.includes(ext)) {
    return res.status(400).json({ message: 'Supported formats are PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, TXT, CSV, PNG, JPG/JPEG, GIF, WEBP, and SVG.' });
  }

  const size = Number(fileSize) || 0;
  if (size > 10 * 1024 * 1024) {
    return res.status(400).json({ message: 'File size exceeds the 10MB limit.' });
  }

  const newMaterial = {
    title: String(title).trim(),
    filename: String(filename || 'material').trim(),
    fileType: String(fileType || ext || 'file').trim().toLowerCase(),
    fileData: String(fileData),
    fileSize: size,
    uploadedAt: new Date(),
  };

  if (!Array.isArray(company.materials)) company.materials = [];
  company.materials.push(newMaterial);
  await company.save();
  res.status(201).json(company);
}));

app.patch('/api/company-prep/:companyId/materials/:materialId', admin, wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company prep profile not found.' });

  const mat = company.materials.id(req.params.materialId);
  if (!mat) return res.status(404).json({ message: 'Material not found.' });

  if (typeof req.body.title === 'string' && req.body.title.trim()) {
    mat.title = req.body.title.trim();
  }
  await company.save();
  res.json(company);
}));

app.delete('/api/company-prep/:companyId/materials/:materialId', admin, wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company prep profile not found.' });

  company.materials.pull(req.params.materialId);
  await company.save();
  res.json(company);
}));

// ── Company-Specific Question Bank Endpoints ──
app.get('/api/company-prep/:companyId/questions', wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company prep profile not found.' });

  let questions = await CompanyQuestion.find({ companyId: company._id }).sort({ category: 1, createdAt: 1 });
  if (questions.length === 0) {
    // Automatically seed 2-3 sample questions for each required skill & aptitude topic
    const sampleQuestions = getSampleQuestionsForCompany(
      company._id,
      company.requiredSkills || [],
      company.aptitudeTopics || []
    );
    if (sampleQuestions.length > 0) {
      await CompanyQuestion.insertMany(sampleQuestions);
      questions = await CompanyQuestion.find({ companyId: company._id }).sort({ category: 1, createdAt: 1 });
    }
  }

  res.json(questions);
}));

app.post('/api/company-prep/:companyId/questions', admin, wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company prep profile not found.' });

  const { skillOrTopic, category, type, title, prompt, difficulty, options, correctAnswer, explanation, starterCode, language, testCases } = req.body;
  if (!skillOrTopic || !title || !prompt) {
    return res.status(400).json({ message: 'Skill/Topic, Title, and Prompt are required.' });
  }

  const newQuestion = await CompanyQuestion.create({
    companyId: company._id,
    skillOrTopic: String(skillOrTopic).trim(),
    category: category === 'programming' ? 'programming' : 'mcq',
    type: category === 'programming' ? 'coding' : 'mcq',
    title: String(title).trim(),
    prompt: String(prompt).trim(),
    difficulty: ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium',
    isSeeded: false,
    options: Array.isArray(options) ? options.map(o => String(o).trim()) : [],
    correctAnswer: String(correctAnswer ?? '0'),
    explanation: String(explanation || ''),
    starterCode: String(starterCode || ''),
    language: language || 'javascript',
    testCases: Array.isArray(testCases) ? testCases : [],
  });

  res.status(201).json(newQuestion);
}));

app.patch('/api/company-prep/:companyId/questions/:questionId', admin, wrap(async (req, res) => {
  const question = await CompanyQuestion.findOne({ _id: req.params.questionId, companyId: req.params.companyId });
  if (!question) return res.status(404).json({ message: 'Question not found.' });

  const allowed = ['skillOrTopic', 'category', 'type', 'title', 'prompt', 'difficulty', 'options', 'correctAnswer', 'explanation', 'starterCode', 'language', 'testCases'];
  for (const key of allowed) {
    if (key in req.body) question[key] = req.body[key];
  }
  // If edited by coordinator, remove seeded flag
  question.isSeeded = false;
  await question.save();
  res.json(question);
}));

app.delete('/api/company-prep/:companyId/questions/:questionId', admin, wrap(async (req, res) => {
  const deleted = await CompanyQuestion.findOneAndDelete({ _id: req.params.questionId, companyId: req.params.companyId });
  if (!deleted) return res.status(404).json({ message: 'Question not found.' });
  res.json({ ok: true });
}));

app.get('/api/company-prep/:companyId',wrap(async(req,res)=>{
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });
  res.json(company);
}));

app.get('/api/company-prep/:companyId/progress',wrap(async(req,res)=>{
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });

  const progress = await UserPrepProgress.findOne({ userId: req.user.id, companyId: company._id }) || { userId: req.user.id, companyId: company._id, completedSkills: [], completedTopics: [], readinessPercentage: 0 };
  const attempts = await CompanyPracticeAttempt.find({ userId: req.user.id, companyId: company._id }).sort({ submittedAt: -1 }).lean();
  const categoryScoreMap = new Map();

  for (const attempt of attempts) {
    const existing = categoryScoreMap.get(attempt.category) || { attempts: 0, best: 0, latest: 0, total: 0 };
    existing.attempts += 1;
    existing.best = Math.max(existing.best, Number(attempt.percentage || 0));
    existing.latest = Number(attempt.percentage || 0);
    existing.total += Number(attempt.percentage || 0);
    categoryScoreMap.set(attempt.category, existing);
  }

  const categorySummary = Array.from(categoryScoreMap.entries()).map(([category, summary]) => ({
    category,
    attemptedSets: summary.attempts,
    bestScore: summary.best,
    latestScore: summary.latest,
    averageScore: Math.round(summary.total / summary.attempts),
  }));

  progress.readinessPercentage = calculateReadiness(company, progress);

  // Enhanced readiness calculation that incorporates actual attempt scores
  const bankCategories = (typeof QUESTION_BANK !== 'undefined' && QUESTION_BANK) ? Object.keys(QUESTION_BANK) : Object.keys(PRACTICE_CATEGORY_LIBRARY);
  const totalSetsAvailable = bankCategories.length * (Number(process.env.SETS_PER_CATEGORY) || 5);
  const totalSetsAttempted = attempts.length;
  const averageAttemptScore = attempts.length ? Math.round(attempts.reduce((s, a) => s + Number(a.percentage || 0), 0) / attempts.length) : 0;

  // Transparent readiness formula:
  // 40% skill/topic checklist completion + 40% practice attempt average + 20% attempt coverage
  const checklistScore = progress.readinessPercentage || 0;
  const coveragePct = totalSetsAvailable ? Math.min(100, Math.round((totalSetsAttempted / totalSetsAvailable) * 100)) : 0;
  const compositeReadiness = Math.round((checklistScore * 0.40) + (averageAttemptScore * 0.40) + (coveragePct * 0.20));
  const finalReadiness = Math.max(0, Math.min(99, compositeReadiness)); // cap at 99 — 100 requires full coverage
  if (progress.toObject) progress.readinessPercentage = finalReadiness;

  // All-time weak topics across all attempts
  const weakTopicCounts = {};
  for (const attempt of attempts) {
    for (const wt of (attempt.weakTopics || [])) {
      weakTopicCounts[wt] = (weakTopicCounts[wt] || 0) + 1;
    }
  }
  const globalWeakTopics = Object.entries(weakTopicCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);

  // Per-set attempt tracking
  const setAttemptMap = {};
  for (const attempt of attempts) {
    const sid = String(attempt.setId);
    if (!setAttemptMap[sid]) setAttemptMap[sid] = [];
    setAttemptMap[sid].push({ percentage: attempt.percentage, submittedAt: attempt.submittedAt });
  }

  res.json({
    company,
    progress: {
      ...(progress.toObject ? progress.toObject() : progress),
      readinessPercentage: finalReadiness,
      categorySummary,
      globalWeakTopics,
      totalSetsAvailable,
      totalSetsAttempted,
      averageAttemptScore,
      setAttemptMap,
      readinessFormula: '40% checklist + 40% avg score + 20% coverage. Max 99% until all sets attempted.',
    },
    attempts,
  });
}));

app.patch('/api/company-prep/:companyId/progress',wrap(async(req,res)=>{
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });
  const completedSkills = [...new Set(Array.isArray(req.body.completedSkills) ? req.body.completedSkills : [])];
  const completedTopics = [...new Set(Array.isArray(req.body.completedTopics) ? req.body.completedTopics : [])];
  const payload = { userId: req.user.id, companyId: company._id, completedSkills, completedTopics };
  payload.readinessPercentage = calculateReadiness(company, payload);
  const progress = await UserPrepProgress.findOneAndUpdate({ userId: req.user.id, companyId: company._id }, { $set: payload }, { upsert: true, new: true, runValidators: true });
  res.json(progress);
}));

// ─── Admin: list all practice sets for a company (with question counts, no question bodies) ───
app.get('/api/admin/company-prep/:companyId/sets', admin, wrap(async (req, res) => {
  const sets = await CompanyPracticeSet.find({ companyId: req.params.companyId }).select('-questions').sort({ category: 1, setNumber: 1 }).lean();
  res.json(sets);
}));

// ─── Admin: get a specific practice set with questions (admin preview) ───
app.get('/api/admin/company-prep/:companyId/sets/:setId', admin, wrap(async (req, res) => {
  const set = await CompanyPracticeSet.findOne({ _id: req.params.setId, companyId: req.params.companyId }).lean();
  if (!set) return res.status(404).json({ message: 'Set not found.' });
  res.json(set);
}));

// ─── Admin: create a new practice set ───
app.post('/api/admin/company-prep/:companyId/sets', admin, wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });
  const { category, setNumber, title, instructions, published, timeLimitMinutes, questions } = req.body;
  if (!category || !setNumber) return res.status(400).json({ message: 'category and setNumber are required.' });
  const normalizedQuestions = Array.isArray(questions) ? questions.map((q, i) => ({
    questionId: q.questionId || `${req.params.companyId}-${category}-s${setNumber}-${i + 1}-${Date.now()}`,
    category, topic: q.topic || category, type: q.type || 'mcq',
    prompt: String(q.prompt || ''), options: Array.isArray(q.options) ? q.options : [],
    answer: String(q.answer || ''), explanation: String(q.explanation || ''),
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
    marks: Number(q.marks) || 1, sampleInput: q.sampleInput || '', sampleOutput: q.sampleOutput || '', constraints: q.constraints || '', codeTemplate: q.codeTemplate || '',
  })) : [];
  const set = await CompanyPracticeSet.create({
    companyId: company._id, category, setNumber: Number(setNumber),
    title: title || `${company.companyName} \u2022 ${category} \u2022 Set ${setNumber}`,
    instructions: instructions || '', published: published !== false,
    timeLimitMinutes: Number(timeLimitMinutes) || 25,
    questionCount: normalizedQuestions.length, questions: normalizedQuestions, createdBy: req.user.id,
  });
  res.status(201).json(set);
}));

// ─── Admin: update set metadata or publish status ───
app.patch('/api/admin/company-prep/:companyId/sets/:setId', admin, wrap(async (req, res) => {
  const allowedFields = ['title', 'instructions', 'published', 'timeLimitMinutes'];
  const update = Object.fromEntries(allowedFields.filter(k => k in req.body).map(k => [k, req.body[k]]));
  const set = await CompanyPracticeSet.findOneAndUpdate({ _id: req.params.setId, companyId: req.params.companyId }, { $set: update }, { new: true, runValidators: true });
  if (!set) return res.status(404).json({ message: 'Set not found.' });
  res.json(set);
}));

// ─── Admin: add a question to an existing set ───
app.post('/api/admin/company-prep/:companyId/sets/:setId/questions', admin, wrap(async (req, res) => {
  const set = await CompanyPracticeSet.findOne({ _id: req.params.setId, companyId: req.params.companyId });
  if (!set) return res.status(404).json({ message: 'Set not found.' });
  const q = req.body;
  const question = {
    questionId: q.questionId || `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    category: set.category, topic: q.topic || set.category, type: q.type || 'mcq',
    prompt: String(q.prompt || ''), options: Array.isArray(q.options) ? q.options : [],
    answer: String(q.answer || ''), explanation: String(q.explanation || ''),
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
    marks: Number(q.marks) || 1, sampleInput: q.sampleInput || '', sampleOutput: q.sampleOutput || '', constraints: q.constraints || '', codeTemplate: q.codeTemplate || '',
  };
  set.questions.push(question);
  set.questionCount = set.questions.length;
  await set.save();
  res.status(201).json(question);
}));

// ─── Admin: update a specific question in a set ───
app.patch('/api/admin/company-prep/:companyId/sets/:setId/questions/:questionId', admin, wrap(async (req, res) => {
  const set = await CompanyPracticeSet.findOne({ _id: req.params.setId, companyId: req.params.companyId });
  if (!set) return res.status(404).json({ message: 'Set not found.' });
  const qIndex = set.questions.findIndex(q => q.questionId === req.params.questionId);
  if (qIndex === -1) return res.status(404).json({ message: 'Question not found.' });
  const allowedQ = ['topic', 'type', 'prompt', 'options', 'answer', 'explanation', 'difficulty', 'marks', 'sampleInput', 'sampleOutput', 'constraints', 'codeTemplate'];
  for (const k of allowedQ) { if (k in req.body) set.questions[qIndex][k] = req.body[k]; }
  await set.save();
  res.json(set.questions[qIndex]);
}));

// ─── Admin: delete a question from a set ───
app.delete('/api/admin/company-prep/:companyId/sets/:setId/questions/:questionId', admin, wrap(async (req, res) => {
  const set = await CompanyPracticeSet.findOne({ _id: req.params.setId, companyId: req.params.companyId });
  if (!set) return res.status(404).json({ message: 'Set not found.' });
  set.questions = set.questions.filter(q => q.questionId !== req.params.questionId);
  set.questionCount = set.questions.length;
  await set.save();
  res.json({ ok: true });
}));

// ─── Admin: delete an entire set ───
app.delete('/api/admin/company-prep/:companyId/sets/:setId', admin, wrap(async (req, res) => {
  const set = await CompanyPracticeSet.findOneAndDelete({ _id: req.params.setId, companyId: req.params.companyId });
  if (!set) return res.status(404).json({ message: 'Set not found.' });
  res.json({ ok: true });
}));

// ─── Student: attempt history for a company ───
app.get('/api/company-prep/:companyId/attempts', wrap(async (req, res) => {
  const company = await CompanyPrep.findById(req.params.companyId);
  if (!company) return res.status(404).json({ message: 'Company not found.' });
  const attempts = await CompanyPracticeAttempt.find({ userId: req.user.id, companyId: company._id }).sort({ submittedAt: -1 }).lean();
  res.json(attempts);
}));

// ─── Interview: list all sessions for the logged-in student ───
app.get('/api/interview/sessions', wrap(async (req, res) => {
  const sessions = await MockInterview.find({ userId: req.user.id }).sort({ createdAt: -1 }).select('-responses').lean();
  res.json(sessions);
}));

// ─── Interview: get detailed session (own only) ───
app.get('/api/interview/:interviewId', wrap(async (req, res) => {
  const interview = await MockInterview.findOne({ _id: req.params.interviewId, userId: req.user.id });
  if (!interview) return res.status(404).json({ message: 'Interview not found.' });
  res.json(interview);
}));

// ─── Interview: generate new session (upgraded) ───
app.post('/api/interview/generate', wrap(async (req, res) => {
  const { companyName, role, interviewType = 'mixed', difficulty = 'beginner', questionCount = 5, companyId } = req.body;
  if (!companyName || !role) return res.status(400).json({ message: 'companyName and role are required.' });
  const count = Math.max(1, Math.min(20, Number(questionCount) || 5));

  const disclaimer = 'These questions are AI-generated for practice purposes and do not represent official ' + companyName + ' interview questions.';

  // Build a type distribution based on interviewType
  function getTypeForIndex(idx, total, type) {
    if (type === 'technical') return 'technical';
    if (type === 'hr') return 'hr';
    if (type === 'behavioral') return 'behavioral';
    // mixed: 50% technical, 25% hr, 25% behavioral
    if (idx < Math.ceil(total * 0.5)) return 'technical';
    if (idx < Math.ceil(total * 0.75)) return 'hr';
    return 'behavioral';
  }

  let questions = [];

  if (aiConfigured()) {
    const studentSkills = req.user.skills?.join(', ') || 'programming basics';
    const systemPrompt = 'You are a college placement interview question generator. Generate realistic but practice-only interview questions for Indian fresher students. Never claim these are actual company questions. Return ONLY valid JSON.';
    const userPrompt = `Generate exactly ${count} interview questions for a fresher applying to ${companyName} as ${role}.
Interview type: ${interviewType}. Difficulty: ${difficulty}. Student skills: ${studentSkills}.
Return JSON array of objects with keys: questionId (string "q1","q2"...), type ("technical"|"hr"|"behavioral"), prompt (the question text), expectedSkills (array of strings), difficulty ("${difficulty}").
For technical: ask about relevant programming, algorithms, or CS concepts.
For hr: ask about motivation, goals, strengths, teamwork.
For behavioral: use situational/STAR-format prompts.
Do not repeat questions. Keep prompts concise. Return only the JSON array.`;

    try {
      const aiAnswer = await askAI(userPrompt, '', process.env);
      if (aiAnswer) {
        const cleaned = aiAnswer.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) {
          questions = parsed.slice(0, count).map((q, i) => ({
            questionId: q.questionId || `q${i + 1}`,
            type: ['technical', 'hr', 'behavioral'].includes(q.type) ? q.type : getTypeForIndex(i, count, interviewType),
            prompt: String(q.prompt || '').trim(),
            expectedSkills: Array.isArray(q.expectedSkills) ? q.expectedSkills : [],
            difficulty,
          })).filter(q => q.prompt.length > 10);
        }
      }
    } catch (_err) {
      questions = [];
    }
  }

  // Fallback question pools (not fake AI output — clearly labeled as practice questions)
  if (questions.length < count) {
    const pools = {
      technical: [
        { prompt: `Explain the concept of object-oriented programming. How does it apply to your projects?`, expectedSkills: ['OOP', 'communication'] },
        { prompt: `What is the difference between a stack and a queue? Give a real-world example for each.`, expectedSkills: ['Data Structures'] },
        { prompt: `Explain what a primary key and foreign key are in a database.`, expectedSkills: ['DBMS', 'SQL'] },
        { prompt: `What is the time complexity of binary search and why?`, expectedSkills: ['Algorithms'] },
        { prompt: `Describe the difference between process and thread.`, expectedSkills: ['Operating Systems'] },
        { prompt: `What is an API? Have you used any APIs in your projects?`, expectedSkills: ['Software Development'] },
        { prompt: `Explain recursion with a simple example.`, expectedSkills: ['Programming Fundamentals'] },
        { prompt: `What is normalization in databases? Why is it important?`, expectedSkills: ['DBMS'] },
        { prompt: `How does the HTTP request-response cycle work?`, expectedSkills: ['Computer Networks'] },
        { prompt: `What are the SOLID principles in software development?`, expectedSkills: ['OOP', 'Design'] },
      ],
      hr: [
        { prompt: `Tell me about yourself and why you are interested in a ${role} role at ${companyName}.`, expectedSkills: ['communication', 'self-awareness'] },
        { prompt: `What are your greatest strengths and how do they make you a good candidate?`, expectedSkills: ['self-awareness'] },
        { prompt: `Where do you see yourself professionally in the next three years?`, expectedSkills: ['goal setting', 'motivation'] },
        { prompt: `Why should we hire you for this position over other candidates?`, expectedSkills: ['confidence', 'self-promotion'] },
        { prompt: `What do you know about ${companyName} and why do you want to work here?`, expectedSkills: ['research', 'motivation'] },
        { prompt: `How do you manage your time when working on multiple tasks or assignments?`, expectedSkills: ['time management'] },
        { prompt: `Describe a time when you had to learn something new quickly. How did you approach it?`, expectedSkills: ['learning agility'] },
      ],
      behavioral: [
        { prompt: `Describe a challenging project you worked on and explain how you overcame the difficulties.`, expectedSkills: ['problem solving', 'resilience'] },
        { prompt: `Tell me about a time you worked in a team where there was disagreement. How did you handle it?`, expectedSkills: ['teamwork', 'conflict resolution'] },
        { prompt: `Describe a situation where you had to meet a tight deadline. What did you do?`, expectedSkills: ['time management', 'pressure handling'] },
        { prompt: `Give an example of a time when you showed initiative on a project or task.`, expectedSkills: ['initiative', 'ownership'] },
        { prompt: `Describe a time you received critical feedback. How did you respond?`, expectedSkills: ['adaptability', 'growth mindset'] },
        { prompt: `Tell me about a successful team project. What was your role and contribution?`, expectedSkills: ['teamwork', 'communication'] },
      ],
    };

    const needed = count - questions.length;
    for (let i = 0; i < needed; i++) {
      const qType = getTypeForIndex(questions.length + i, count, interviewType);
      const pool = pools[qType] || pools.technical;
      const item = pool[i % pool.length];
      questions.push({ questionId: `q${questions.length + 1}`, type: qType, prompt: item.prompt, expectedSkills: item.expectedSkills, difficulty });
    }
  }

  // Deduplicate by prompt
  const seen = new Set();
  questions = questions.filter(q => {
    if (seen.has(q.prompt)) return false;
    seen.add(q.prompt);
    return true;
  }).slice(0, count);

  const interview = await MockInterview.create({
    userId: req.user.id, companyName, role,
    companyId: companyId || undefined,
    interviewType, difficulty, questionCount: questions.length,
    questions, status: 'created', disclaimer,
  });
  res.status(201).json({ interviewId: interview._id, questions, disclaimer });
}));
// ─── Interview: submit and get AI feedback (upgraded) ───
app.post('/api/interview/:interviewId/submit', wrap(async (req, res) => {
  const interview = await MockInterview.findOne({ _id: req.params.interviewId, userId: req.user.id });
  if (!interview) return res.status(404).json({ message: 'Interview not found.' });

  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  interview.responses = answers.map((answer) => ({
    questionId: answer.questionId,
    answerText: answer.answerText || '',
    audioUrl: answer.audioUrl || '',
    submittedAt: new Date(),
  }));
  interview.status = 'completed';
  interview.timeTakenSeconds = Number(req.body.timeTakenSeconds) || 0;

  const qaText = interview.questions.map((q) => {
    const a = interview.responses.find((r) => r.questionId === q.questionId);
    return `Q [${q.type}]: ${q.prompt}\nA: ${a?.answerText || '(no answer)'}`;
  }).join('\n\n');

  if (!aiConfigured()) {
    interview.feedback = {
      overallScore: 0,
      strengths: [],
      improvements: ['Configure an AI service (AI_API_KEY, AI_BASE_URL, AI_MODEL in .env) to receive real feedback.'],
      summary: 'AI evaluation is not configured. Set up the AI service to receive detailed feedback. Your answers have been saved.',
      detailedFeedback: {},
      perQuestionFeedback: interview.questions.map(q => ({ questionId: q.questionId, score: 0, strengths: [], weaknesses: ['AI not configured'], missingConcepts: [], improvementSuggestions: 'Enable AI service for feedback.', exampleStrongerAnswer: '' })),
      technicalAccuracy: 0, relevance: 0, clarity: 0, completeness: 0, communication: 0,
    };
    await interview.save();
    return res.json(interview);
  }

  try {
    const isHrOrBehavioral = ['hr', 'behavioral', 'mixed'].includes(interview.interviewType);
    const evalPrompt = `You are an expert interview coach evaluating a ${interview.difficulty}-level fresher interview for a ${interview.role} role at ${interview.companyName}. Interview type: ${interview.interviewType}.

Evaluate each answer for: technical accuracy, relevance, clarity, completeness, communication quality.
${isHrOrBehavioral ? 'For behavioral/HR questions, assess STAR framework usage (Situation, Task, Action, Result).' : ''}

Interview Q&A:
${qaText}

Return ONLY valid JSON with this exact structure:
{
  "overallScore": <0-100 number>,
  "technicalAccuracy": <0-100>,
  "relevance": <0-100>,
  "clarity": <0-100>,
  "completeness": <0-100>,
  "communication": <0-100>,
  "strengths": ["strength1", "strength2"],
  "improvements": ["area1", "area2"],
  "summary": "2-3 sentence overall assessment",
  "perQuestionFeedback": [
    {
      "questionId": "q1",
      "score": <0-10>,
      "strengths": ["what was good"],
      "weaknesses": ["what was missing"],
      "missingConcepts": ["concept1"],
      "improvementSuggestions": "specific advice",
      "exampleStrongerAnswer": "a brief better answer"${isHrOrBehavioral ? ',\n      "starAssessment": "STAR analysis if applicable"' : ''}
    }
  ],
  "detailedFeedback": {
    "technicalDepth": "comment",
    "communication": "comment",
    "confidence": "comment"
  }
}
Be honest and constructive. Award 0 for no-answer. Scores must reflect actual answer quality.`;

    const aiAnswer = await askAI(evalPrompt, '', process.env);
    if (aiAnswer) {
      const cleaned = aiAnswer.replace(/```json|```/g, '').trim();
      interview.feedback = JSON.parse(cleaned);
    }
  } catch (_err) {
    interview.feedback = {
      overallScore: 50,
      strengths: ['Answers were submitted'],
      improvements: ['AI evaluation temporarily unavailable; your answers are saved for review'],
      summary: 'Your interview session was saved. AI evaluation could not complete at this time. Try again or review your answers manually.',
      detailedFeedback: {},
      perQuestionFeedback: [],
      technicalAccuracy: 0, relevance: 0, clarity: 0, completeness: 0, communication: 0,
    };
  }

  await interview.save();
  res.json(interview);
}));

app.put('/api/content',admin,wrap(async(req,res)=>{const value=mergeContent(req.body);await Content.findOneAndUpdate({key:'site'},{$set:{value}},{upsert:true});res.json(value)}));
app.post('/api/runner',rateLimit({windowMs:60000,limit:8}),wrap(async(req,res)=>{try{res.json(await runRemote(req.body))}catch(e){res.status(400).json({message:e.message})}}));
app.get('/api/me',(req,res)=>res.json(req.user));app.patch('/api/me',wrap(async(req,res)=>{const fields=['branch','section','tenthPercentage','twelfthPercentage','name','email','department','batch','cgpa','backlogs','phone','skills','certifications','projects','internships','completed','results','analysis','progress','onboarded','practice','certificates','resumeProfile'];const update=Object.fromEntries(fields.filter(k=>k in req.body).map(k=>[k,req.body[k]]));if(req.user.role==='student'){delete update.name;delete update.cgpa;}res.json(await User.findByIdAndUpdate(req.user.id,{$set:update},{new:true,runValidators:true}))}));app.get('/api/students',admin,wrap(async(req,res)=>res.json(await User.find({role:'student'}).sort({regNo:1}))));
app.get('/api/drives',wrap(async(req,res)=>res.json(await Drive.find().sort({date:1}))));app.post('/api/drives',admin,wrap(async(req,res)=>{const data=driveFields(req.body);res.status(201).json(await Drive.create({...data,initial:String(data.name||'')[0],color:'#7655d4',type:'Full-time'}))}));app.delete('/api/drives/:id',admin,wrap(async(req,res)=>{const d=await Drive.findByIdAndDelete(req.params.id);if(!d)return res.status(404).json({message:'Drive not found.'});res.json({ok:true})}));
app.get('/api/applications',wrap(async(req,res)=>res.json((await Application.find(req.user.role==='admin'?{}:{studentId:req.user.id})).map(trackedApplication))));app.post('/api/applications',wrap(async(req,res)=>{if(req.user.role!=='student')return res.status(403).json({message:'Student access required.'});const d=await Drive.findById(req.body.driveId);if(!d)return res.status(404).json({message:'Drive not found.'});const details=registrationDetails(req.user,req.body.registrationDetails);if(!match({...req.user.toJSON(),...details},d).eligible)return res.status(403).json({message:'Your profile does not meet this drive’s criteria.'});if(new Date(d.date+'T23:59:59Z')<new Date())return res.status(400).json({message:'This drive has closed.'});res.status(201).json(await Application.create(initialApplication({...req.user.toJSON(),...details},d)))}));app.patch('/api/applications/:id',admin,wrap(async(req,res)=>{
 const current=await Application.findById(req.params.id);
 if(!current)return res.status(404).json({message:'Application not found.'});
 const next=transitionApplication(current,req.body);
 const update={status:next.status,isEliminated:next.isEliminated,eliminatedAtRound:next.eliminatedAtRound,history:next.history};
 const a=await Application.findOneAndUpdate({_id:current._id,status:current.status,isEliminated:{$ne:true}},{$set:update},{new:true,runValidators:true});
 if(!a)return res.status(409).json({message:'Another coordinator updated this application. Refresh and try again.'});
 res.json(trackedApplication(a));
}));
app.get('/api/drives/:id/applications',admin,wrap(async(req,res)=>{
 const drive=await Drive.findById(req.params.id);if(!drive)return res.status(404).json({message:'Drive not found.'});
 res.json((await Application.find({driveId:drive.id}).sort({date:1})).map(trackedApplication));
}));
app.get('/api/drives/:id/applications/export',admin,wrap(async(req,res)=>{
 const drive=await Drive.findById(req.params.id);if(!drive)return res.status(404).json({message:'Drive not found.'});
 const applications=await Application.find({driveId:drive.id}).sort({date:1});
 const students=await User.find({_id:{$in:applications.map(a=>a.studentId)}});
 const bytes=await registrationWorkbook(registrationRows(applications,students),drive.name);
 res.setHeader('Content-Type',XLSX_MIME);res.setHeader('Content-Disposition','attachment; filename="'+registrationFilename(drive.name)+'"');res.setHeader('Cache-Control','no-store');res.send(Buffer.from(bytes));
}));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024},fileFilter:(req,f,cb)=>cb(f.mimetype==='application/pdf'?null:Error('Only PDFs are supported.'),f.mimetype==='application/pdf')});app.post('/api/resume',upload.single('resume'),wrap(async(req,res)=>{if(!req.file||req.file.buffer.subarray(0,5).toString()!=='%PDF-')return res.status(400).json({message:'Upload a valid PDF.'});let parsed;try{parsed=await pdf(req.file.buffer)}catch{return res.status(400).json({message:'Could not read this PDF. Try a text-based PDF.'})}if(parsed.text.trim().length<80)return res.status(400).json({message:'Not enough readable text. Scanned PDFs need OCR.'});const extracted=detailedResume(parsed.text);if(req.user.role==='student'&&req.user.name){if(!verifyResumeName(extracted.extractedName,req.user.name,parsed.text)){return res.status(400).json({message:`Identity Verification Failed: This resume does not belong to you. The name on the resume does not match your registered name (${req.user.name}).`,nameMismatch:true});}}const result={...analyze(parsed.text),extraction:extracted};const updates=resumeUpdates(extracted);delete updates.name;delete updates.cgpa;const personalized=resumeGuidance(result,extracted.skills||[]);result.personalizedRoadmap={...personalized,fingerprint:getRoadmapFingerprint({id:req.user.id,skills:extracted.skills},result),timestamp:new Date().toISOString()};await User.findByIdAndUpdate(req.user.id,{$set:{...updates,analysis:result,onboarded:true}});res.json(result)}));app.post('/api/resume/text',wrap(async(req,res)=>{if(typeof req.body.text!=='string'||req.body.text.length<80||req.body.text.length>100000)return res.status(400).json({message:'Provide 80–100,000 characters of resume text.'});const extracted=detailedResume(req.body.text);if(req.user.role==='student'&&req.user.name){if(!verifyResumeName(extracted.extractedName,req.user.name,req.body.text)){return res.status(400).json({message:`Identity Verification Failed: This resume does not belong to you. The name on the resume does not match your registered name (${req.user.name}).`,nameMismatch:true});}}const result={...analyze(req.body.text),extraction:extracted};if(req.body.useAI){if(aiConfigured()){try{result.aiAdvice=await askAI('Recommend a four-week placement preparation plan based on this resume. Identify strengths, gaps, and concrete practice tasks. Do not repeat email, phone or other personal contact details. Resume:\n'+req.body.text)}catch{result.aiNotice='The AI service could not respond. Your rule-based analysis and roadmap are still available.'}}else result.aiNotice='No AI service is configured. Your analysis uses skill extraction and completeness rules.'}const updates=resumeUpdates(extracted);delete updates.name;delete updates.cgpa;const personalized=resumeGuidance(result,extracted.skills||[]);result.personalizedRoadmap={...personalized,fingerprint:getRoadmapFingerprint({id:req.user.id,skills:extracted.skills},result),timestamp:new Date().toISOString()};await User.findByIdAndUpdate(req.user.id,{$set:{...updates,analysis:result,onboarded:true}});res.json(result)}));
app.post('/api/roadmap/personalized',wrap(async(req,res)=>{const user=req.user;const analysis=user.analysis||{};const studentSkills=extractStudentSkills(analysis,user.skills||[]);const fullText=analysis?.extraction?.fullText||'';const {matched,missing}=compareSkillsWithTracks(studentSkills,fullText);let customLearnMap=null;if(aiConfigured()&&(studentSkills.length>0||fullText.length>0)){try{const prompt=buildPersonalizationAIPrompt(studentSkills,missing,matched);const aiResponse=await askAI(prompt,'',process.env);const jsonMatch=aiResponse.match(/\[\s*\{[\s\S]*\}\s*\]/);if(jsonMatch){const parsed=JSON.parse(jsonMatch[0]);customLearnMap={};parsed.forEach(item=>{if(item?.id&&item?.learn)customLearnMap[item.id]=item.learn;});}}catch(e){console.warn('Personalized roadmap AI call failed, using deterministic guidance:',e.message);}}const roadmap=resumeGuidance(analysis,user.skills||[],{customLearnMap});const fingerprint=getRoadmapFingerprint(user,analysis);const result={...roadmap,fingerprint,aiGenerated:Boolean(customLearnMap),timestamp:new Date().toISOString()};await User.findByIdAndUpdate(user.id,{$set:{'analysis.personalizedRoadmap':result}});res.json(result);}));
const aiLimit=rateLimit({windowMs:60*1000,limit:20});
app.post('/api/assistant',aiLimit,wrap(async(req,res)=>{
  if(typeof req.body.message!=='string'||!req.body.message.trim()||req.body.message.length>2000)
    return res.status(400).json({message:'Ask a question between 1 and 2,000 characters.'});
  const history=Array.isArray(req.body.history)?req.body.history:[];
  const fallback=tutorAnswer(req.body.message,history);
  if(aiConfigured()){
    try{
      let context=(fallback.sources||[]).map(s=>topics.find(t=>t.id===s.id)?.concept).filter(Boolean).join('\n');
      try{
        const queryTerms=req.body.message.toLowerCase().split(/\s+/).filter(w=>w.length>3);
        if(queryTerms.length>0){
          const regexTerm=queryTerms.slice(0,4).join('|');
          const materials=await Material.find({
            $or:[
              {title:{$regex:regexTerm,$options:'i'}},
              {text:{$regex:regexTerm,$options:'i'}},
              {category:{$regex:regexTerm,$options:'i'}}
            ]
          }).limit(3).lean();
          if(materials&&materials.length>0){
            context+='\nUploaded Study Materials:\n'+materials.map(m=>`[${m.title} - ${m.category}]: ${m.text.slice(0,1000)}`).join('\n');
          }
        }
      }catch(matErr){}
      const answer=await askAI(req.body.message,context,process.env,fetch,history);
      return res.json({answer,mode:'AI study assistant',sources:fallback.sources||[]});
    }catch(err){
      console.warn('AI live provider call failed, using educational assistant fallback:',err.message);
      fallback.answer='[Notice: AI live provider is currently unreachable. Here is an answer from your PlacementPath study guides]\n\n'+fallback.answer;
    }
  }
  res.json(fallback);
}));
app.get('/api/materials',wrap(async(req,res)=>res.json(await Material.find().sort({createdAt:-1}))));
app.post('/api/materials',admin,wrap(async(req,res)=>{const{title,category,kind,text='',source='',year='',filename='',fileData=''}=req.body;if(typeof title!=='string'||!title.trim()||typeof text!=='string'||typeof fileData!=='string'||(!text.trim()&&!fileData))return res.status(400).json({message:'Provide a title and notes or a file.'});if(!['DSA','Programming','CS fundamentals','Aptitude','Communication','PYQ'].includes(category))return res.status(400).json({message:'Invalid category.'});if(category==='PYQ'&&(!source||!year))return res.status(400).json({message:'Add the paper source and year.'});if(fileData){if(!/^data:(application\/pdf|text\/plain);base64,[A-Za-z0-9+/=]+$/.test(fileData))return res.status(400).json({message:'Only PDF and TXT uploads are supported.'});const buffer=Buffer.from(fileData.split(',')[1],'base64');if(buffer.length>2*1024*1024)return res.status(400).json({message:'Upload must be no larger than 2 MB.'});if(fileData.startsWith('data:application/pdf')&&buffer.subarray(0,5).toString()!=='%PDF-')return res.status(400).json({message:'Invalid PDF content.'});}res.status(201).json(await Material.create({title,category,kind,text,source,year,filename,fileData}))}));
app.patch('/api/materials/:id',admin,wrap(async(req,res)=>{const keys=['title','category','kind','text','source','year'];const data=Object.fromEntries(keys.filter(k=>typeof req.body[k]==='string').map(k=>[k,req.body[k]]));const m=await Material.findByIdAndUpdate(req.params.id,{$set:data,$unset:{pdfUrl:1}},{new:true,runValidators:true});if(!m)return res.status(404).json({message:'Material not found'});res.json(m)}));
app.delete('/api/materials/:id',admin,wrap(async(req,res)=>{const m=await Material.findByIdAndDelete(req.params.id);if(!m)return res.status(404).json({message:'Material not found.'});res.json({ok:true})}));
app.patch('/api/drives/:id',admin,wrap(async(req,res)=>{const data=driveFields(req.body);const d=await Drive.findByIdAndUpdate(req.params.id,{$set:data},{new:true,runValidators:true});if(!d)return res.status(404).json({message:'Company not found.'});res.json(d)}));
app.patch('/api/students/:id',admin,wrap(async(req,res)=>{const keys=['name','department','cgpa','backlogs'];const data=Object.fromEntries(keys.filter(k=>k in req.body).map(k=>[k,req.body[k]]));const u=await User.findOneAndUpdate({_id:req.params.id,role:'student'},{$set:data},{new:true,runValidators:true});if(!u)return res.status(404).json({message:'Student not found.'});res.json(u)}));
app.delete('/api/students/:id',admin,wrap(async(req,res)=>{const u=await User.findOneAndDelete({_id:req.params.id,role:'student'});if(!u)return res.status(404).json({message:'Student not found.'});res.json({ok:true})}));

const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distDir, 'index.html'));
});

app.use((err,req,res,next)=>{if(err.status&&err.status>=400&&err.status<500)return res.status(err.status).json({message:err.message});if(err.code===11000)return res.status(409).json({message:'This account or application already exists.'});if(err instanceof multer.MulterError)return res.status(400).json({message:'PDF must be smaller than 5 MB.'});if(['ValidationError','CastError'].includes(err.name))return res.status(400).json({message:'Check your input values.'});console.error(err.message);res.status(500).json({message:'Unable to complete your request. Please try again.'})});
mongoose.connection.on('error', err => {
  console.warn('MongoDB connection note:', err.message);
});
const mongoUri = await ensureMongoUri();
if (mongoose.connection.readyState === 0) await mongoose.connect(mongoUri, mongoOptions);
try {
  await ensureBaseDataSeed();
} catch (e) {
  console.warn('Base data seed note:', e.message);
}
try {
  await ensurePracticeDataSeed();
} catch (e) {
  console.warn('Practice data seed note:', e.message);
}
const basePort = Number(process.env.PORT || 4000);
const listenPort = await new Promise((resolve, reject) => {
  const tryPort = (port) => {
    const server = app.listen(port, () => {
      console.log(`Placement API ready on http://localhost:${port}`);
      resolve(port);
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        if (port === basePort + 20) return reject(new Error(`No free port found near ${basePort}.`));
        tryPort(port + 1);
        return;
      }
      reject(err);
    });
  };
  tryPort(basePort);
});
process.env.PORT = String(listenPort);
console.log('Active API port set to', listenPort);
