/**
 * Seed data generator for Company-Specific Questions.
 * Generates 2-3 sample questions for each required skill and aptitude topic,
 * marked clearly with isSeeded: true so coordinators can edit or replace them.
 */

export function getSampleQuestionsForCompany(companyId, skills = [], topics = []) {
  const questions = [];

  // Map of skills to sample programming & MCQ questions
  const skillQuestionMap = {
    java: [
      {
        skillOrTopic: 'Java',
        category: 'programming',
        type: 'coding',
        title: 'Two Sum - Find Pair Target',
        prompt: 'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to target.\n\nInput format: JSON string with `nums` and `target`\nOutput format: JSON array with the two 0-based indices [i, j]',
        difficulty: 'easy',
        language: 'javascript',
        starterCode: `function solution(stdin) {
  const { nums, target } = JSON.parse(stdin);
  // Write your code here
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return JSON.stringify([map.get(complement), i]);
    }
    map.set(nums[i], i);
  }
  return "[]";
}`,
        testCases: [
          { input: '{"nums": [2, 7, 11, 15], "target": 9}', expectedOutput: '[0,1]' },
          { input: '{"nums": [3, 2, 4], "target": 6}', expectedOutput: '[1,2]' },
          { input: '{"nums": [3, 3], "target": 6}', expectedOutput: '[0,1]' },
        ],
      },
      {
        skillOrTopic: 'Java',
        category: 'programming',
        type: 'coding',
        title: 'Reverse Words in String',
        prompt: 'Given an input string `s`, reverse the order of the words.\nA word is defined as a sequence of non-space characters. Words will be separated by at least one space.\n\nInput: string\nOutput: reversed words string',
        difficulty: 'medium',
        language: 'javascript',
        starterCode: `function solution(stdin) {
  const s = stdin.trim();
  // Reverse the words
  return s.split(/\\s+/).reverse().join(" ");
}`,
        testCases: [
          { input: 'the sky is blue', expectedOutput: 'blue is sky the' },
          { input: '  hello world  ', expectedOutput: 'world hello' },
          { input: 'Placement Path 2027', expectedOutput: '2027 Path Placement' },
        ],
      },
      {
        skillOrTopic: 'Java',
        category: 'mcq',
        type: 'mcq',
        title: 'Method Overriding in Java',
        prompt: 'Which of the following statements about method overriding in Java is TRUE?',
        difficulty: 'medium',
        options: [
          'Private methods can be overridden in subclasses.',
          'The overriding method cannot have a more restrictive access modifier than the parent method.',
          'Static methods can be overridden to achieve runtime polymorphism.',
          'Constructors can be overridden in child classes.',
        ],
        correctAnswer: '1',
        explanation: 'In Java, an overriding method cannot be assigned weaker access privileges than the method in the superclass (e.g., a public method cannot be overridden as protected or private).',
      },
    ],
    sql: [
      {
        skillOrTopic: 'SQL',
        category: 'programming',
        type: 'coding',
        title: 'Filter High Earners (JSON Simulation)',
        prompt: 'Given a JSON array of employee records `[{"name": "...", "salary": ...}]`, return a comma-separated list of names of employees earning greater than 50,000, sorted alphabetically.',
        difficulty: 'easy',
        language: 'javascript',
        starterCode: `function solution(stdin) {
  const employees = JSON.parse(stdin);
  // Filter salary > 50000 and sort names
  const result = employees
    .filter(e => e.salary > 50000)
    .map(e => e.name)
    .sort();
  return result.join(", ");
}`,
        testCases: [
          { input: '[{"name": "Alice", "salary": 60000}, {"name": "Bob", "salary": 45000}, {"name": "Charlie", "salary": 75000}]', expectedOutput: 'Alice, Charlie' },
          { input: '[{"name": "David", "salary": 30000}]', expectedOutput: '' },
        ],
      },
      {
        skillOrTopic: 'SQL',
        category: 'mcq',
        type: 'mcq',
        title: 'Difference Between WHERE and HAVING',
        prompt: 'What is the primary difference between the WHERE and HAVING clauses in SQL?',
        difficulty: 'easy',
        options: [
          'WHERE filters rows before aggregation; HAVING filters groups after aggregation.',
          'HAVING filters rows before grouping; WHERE filters groups after aggregation.',
          'WHERE can only be used with SELECT; HAVING can only be used with UPDATE.',
          'There is no difference; they are aliases.',
        ],
        correctAnswer: '0',
        explanation: 'The WHERE clause filters individual rows before any GROUP BY operations take place. The HAVING clause filters aggregated group results produced by GROUP BY.',
      },
      {
        skillOrTopic: 'SQL',
        category: 'mcq',
        type: 'mcq',
        title: 'INNER JOIN vs LEFT JOIN',
        prompt: 'Which join type returns ALL rows from the left table regardless of whether there is a match in the right table?',
        difficulty: 'easy',
        options: [
          'INNER JOIN',
          'LEFT JOIN (LEFT OUTER JOIN)',
          'RIGHT JOIN',
          'CROSS JOIN',
        ],
        correctAnswer: '1',
        explanation: 'A LEFT JOIN returns all records from the left table and the matched records from the right table. If there is no match, the right side returns NULL.',
      },
    ],
    'problem solving': [
      {
        skillOrTopic: 'Problem Solving',
        category: 'programming',
        type: 'coding',
        title: 'Valid Palindrome (Alphanumeric)',
        prompt: 'Given a string `s`, return "true" if it is a palindrome, considering only alphanumeric characters and ignoring cases. Otherwise, return "false".',
        difficulty: 'easy',
        language: 'javascript',
        starterCode: `function solution(stdin) {
  const clean = stdin.toLowerCase().replace(/[^a-z0-9]/g, "");
  const reversed = clean.split("").reverse().join("");
  return clean === reversed ? "true" : "false";
}`,
        testCases: [
          { input: 'A man, a plan, a canal: Panama', expectedOutput: 'true' },
          { input: 'race a car', expectedOutput: 'false' },
          { input: 'Was it a car or a cat I saw?', expectedOutput: 'true' },
        ],
      },
      {
        skillOrTopic: 'Problem Solving',
        category: 'programming',
        type: 'coding',
        title: 'Maximum Subarray Sum (Kadane)',
        prompt: 'Given an integer array `nums` as a JSON string, find the contiguous subarray which has the largest sum and return its sum.\n\nInput: [int]\nOutput: int',
        difficulty: 'medium',
        language: 'javascript',
        starterCode: `function solution(stdin) {
  const nums = JSON.parse(stdin);
  let maxSoFar = nums[0];
  let currMax = nums[0];
  for (let i = 1; i < nums.length; i++) {
    currMax = Math.max(nums[i], currMax + nums[i]);
    maxSoFar = Math.max(maxSoFar, currMax);
  }
  return String(maxSoFar);
}`,
        testCases: [
          { input: '[-2, 1, -3, 4, -1, 2, 1, -5, 4]', expectedOutput: '6' },
          { input: '[1]', expectedOutput: '1' },
          { input: '[5, 4, -1, 7, 8]', expectedOutput: '23' },
        ],
      },
      {
        skillOrTopic: 'Problem Solving',
        category: 'mcq',
        type: 'mcq',
        title: 'Time Complexity of Binary Search',
        prompt: 'What is the worst-case time complexity of searching an element in a sorted array of size N using Binary Search?',
        difficulty: 'easy',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        correctAnswer: '1',
        explanation: 'Binary Search halves the search space in each step, resulting in O(log N) worst-case time complexity.',
      },
    ],
    communication: [
      {
        skillOrTopic: 'Communication',
        category: 'mcq',
        type: 'mcq',
        title: 'Professional Email Subject Line',
        prompt: 'Which subject line is most appropriate when submitting an inquiry regarding your placement interview schedule?',
        difficulty: 'easy',
        options: [
          'URGENT PLEASE REPLY ASAP!!',
          'Interview Inquiry - [Your Name] - [Roll No] - [Company Name] Drive',
          'Hey I have a question about my interview',
          'Regarding campus',
        ],
        correctAnswer: '1',
        explanation: 'A professional subject line should be clear, concise, and include identifying details such as name, roll number, and company drive context.',
      },
      {
        skillOrTopic: 'Communication',
        category: 'mcq',
        type: 'mcq',
        title: 'Handling Technical Disagreements',
        prompt: 'During a group discussion or technical interview, how should you respond if a peer proposes an architectural solution you believe is sub-optimal?',
        difficulty: 'medium',
        options: [
          'Directly tell them their idea is flawed and will fail.',
          'Acknowledge their perspective, highlight the trade-offs diplomatically, and propose an alternative with objective reasoning.',
          'Stay silent to avoid conflict and let the interviewer decide.',
          'Interrupt immediately so incorrect information is not discussed further.',
        ],
        correctAnswer: '1',
        explanation: 'Collaborative problem solving requires acknowledging colleagues, discussing trade-offs objectively, and offering well-reasoned alternatives.',
      },
    ],
    'os concepts': [
      {
        skillOrTopic: 'OS Concepts',
        category: 'mcq',
        type: 'mcq',
        title: 'Deadlock Conditions (Coffman Conditions)',
        prompt: 'Which of the following is NOT one of the four necessary conditions for a deadlock to occur?',
        difficulty: 'medium',
        options: [
          'Mutual Exclusion',
          'Hold and Wait',
          'Preemption Allowed',
          'Circular Wait',
        ],
        correctAnswer: '2',
        explanation: 'The four necessary conditions for deadlock are: Mutual Exclusion, Hold and Wait, No Preemption (resources cannot be preempted), and Circular Wait.',
      },
      {
        skillOrTopic: 'OS Concepts',
        category: 'mcq',
        type: 'mcq',
        title: 'Process vs Thread',
        prompt: 'What resource is typically shared among threads belonging to the same process?',
        difficulty: 'easy',
        options: [
          'Stack memory and program counter',
          'Registers and thread IDs',
          'Code segment, data segment, and open file descriptors',
          'Each thread has completely independent virtual address space',
        ],
        correctAnswer: '2',
        explanation: 'Threads within the same process share the process address space, including code, data, and OS resources like open files. Each thread has its own register state, program counter, and stack.',
      },
    ],
  };

  // Map of aptitude topics to sample MCQs
  const topicQuestionMap = {
    'quantitative aptitude': [
      {
        skillOrTopic: 'Quantitative Aptitude',
        category: 'mcq',
        type: 'mcq',
        title: 'Profit & Loss Calculation',
        prompt: 'A trader buys an item for ₹800 and sells it for ₹1,000. What is his percentage profit?',
        difficulty: 'easy',
        options: ['20%', '25%', '30%', '15%'],
        correctAnswer: '1',
        explanation: 'Profit = Selling Price - Cost Price = 1,000 - 800 = ₹200. Profit % = (200 / 800) * 100 = 25%.',
      },
      {
        skillOrTopic: 'Quantitative Aptitude',
        category: 'mcq',
        type: 'mcq',
        title: 'Time and Work Problem',
        prompt: 'Pipe A can fill a tank in 6 hours, and Pipe B can fill it in 12 hours. If both pipes are opened together, how long will it take to fill the tank?',
        difficulty: 'medium',
        options: ['4 hours', '3.5 hours', '5 hours', '4.5 hours'],
        correctAnswer: '0',
        explanation: 'In 1 hour, Pipe A fills 1/6 and Pipe B fills 1/12. Combined rate = 1/6 + 1/12 = 3/12 = 1/4 per hour. Time needed = 4 hours.',
      },
      {
        skillOrTopic: 'Quantitative Aptitude',
        category: 'mcq',
        type: 'mcq',
        title: 'Speed, Time and Distance',
        prompt: 'A train 150 meters long is traveling at 54 km/h. How many seconds will it take to pass an electric pole?',
        difficulty: 'medium',
        options: ['8 seconds', '10 seconds', '12 seconds', '15 seconds'],
        correctAnswer: '1',
        explanation: 'Speed in m/s = 54 * (5 / 18) = 15 m/s. Distance = length of train = 150 m. Time = 150 / 15 = 10 seconds.',
      },
    ],
    'logical reasoning': [
      {
        skillOrTopic: 'Logical Reasoning',
        category: 'mcq',
        type: 'mcq',
        title: 'Number Series Completion',
        prompt: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
        difficulty: 'easy',
        options: ['40', '42', '44', '46'],
        correctAnswer: '1',
        explanation: 'The differences between consecutive terms are: +4, +6, +8, +10. The next difference is +12. 30 + 12 = 42. (Alternatively: n*(n+1) -> 1*2, 2*3, 3*4, 4*5, 5*6, 6*7 = 42).',
      },
      {
        skillOrTopic: 'Logical Reasoning',
        category: 'mcq',
        type: 'mcq',
        title: 'Coding-Decoding',
        prompt: 'If "CLOUD" is coded as "DNPRE", what is the code for "STORM"?',
        difficulty: 'medium',
        options: ['TUPSN', 'TUPTN', 'UVRTO', 'TTPSN'],
        correctAnswer: '0',
        explanation: 'C(+1)=D, L(+2)=N, O(+1)=P, U(+1)=R (Wait: C+1=D, L+2=N, O+1=P, U(-3)=R, D(+1)=E). For STORM: S+1=T, T+1=U, O+1=P, R+1=S, M+1=N -> TUPSN.',
      },
      {
        skillOrTopic: 'Logical Reasoning',
        category: 'mcq',
        type: 'mcq',
        title: 'Blood Relations',
        prompt: 'Pointing to a gentleman, Deepak said, "His only brother is the father of my daughter\'s father." How is the gentleman related to Deepak?',
        difficulty: 'medium',
        options: ['Grandfather', 'Father', 'Uncle', 'Brother-in-law'],
        correctAnswer: '2',
        explanation: 'My daughter\'s father is Deepak himself. So the father of Deepak is Deepak\'s father. The gentleman is the only brother of Deepak\'s father, which makes him Deepak\'s Uncle (paternal uncle).',
      },
    ],
    'verbal ability': [
      {
        skillOrTopic: 'Verbal Ability',
        category: 'mcq',
        type: 'mcq',
        title: 'Subject-Verb Agreement',
        prompt: 'Choose the grammatically correct sentence:',
        difficulty: 'easy',
        options: [
          'Either the team members or the manager are responsible.',
          'Either the team members or the manager is responsible.',
          'Neither of the two candidates have completed their test.',
          'Each of the students were given a certificate.',
        ],
        correctAnswer: '1',
        explanation: 'When subjects are connected by "or" / "nor", the verb agrees with the nearer subject. Here "manager" is singular, so "is" is correct.',
      },
      {
        skillOrTopic: 'Verbal Ability',
        category: 'mcq',
        type: 'mcq',
        title: 'Synonym Identification',
        prompt: 'Choose the closest synonym for the word "METICULOUS":',
        difficulty: 'medium',
        options: ['Careless', 'Thorough and precise', 'Aggressive', 'Hasty'],
        correctAnswer: '1',
        explanation: '"Meticulous" means showing great attention to detail; very careful and precise.',
      },
      {
        skillOrTopic: 'Verbal Ability',
        category: 'mcq',
        type: 'mcq',
        title: 'Sentence Completion',
        prompt: 'The new algorithm was designed to ______ the processing time without compromising data accuracy.',
        difficulty: 'easy',
        options: ['amplify', 'curtail', 'elongate', 'disregard'],
        correctAnswer: '1',
        explanation: '"Curtail" means to reduce in extent or quantity. It fits the context of reducing processing time.',
      },
    ],
  };

  // Add questions for each company skill
  for (const s of skills) {
    const sName = typeof s === 'string' ? s : s.skill;
    if (!sName) continue;
    const key = sName.toLowerCase().trim();
    const matches = skillQuestionMap[key] || [
      {
        skillOrTopic: sName,
        category: 'programming',
        type: 'coding',
        title: `${sName} Coding Practice`,
        prompt: `Implement a solution demonstrating ${sName} fundamentals.\nInput: String input\nOutput: Processed output`,
        difficulty: 'easy',
        language: 'javascript',
        starterCode: `function solution(stdin) {\n  // Solution for ${sName}\n  return stdin.trim().toUpperCase();\n}`,
        testCases: [
          { input: 'hello world', expectedOutput: 'HELLO WORLD' },
          { input: 'placement preparation', expectedOutput: 'PLACEMENT PREPARATION' },
        ],
      },
      {
        skillOrTopic: sName,
        category: 'mcq',
        type: 'mcq',
        title: `${sName} Core Concept MCQ`,
        prompt: `Which of the following best represents best practices in ${sName}?`,
        difficulty: 'medium',
        options: [
          'Maintaining modular, readable, and well-tested code',
          'Writing everything into a single monolith function',
          'Avoiding comments and documentation',
          'Ignoring edge cases and error handling',
        ],
        correctAnswer: '0',
        explanation: 'Best engineering practice emphasizes modularity, testing, readability, and maintainability.',
      },
    ];

    for (const q of matches) {
      questions.push({
        ...q,
        companyId,
        isSeeded: true,
      });
    }
  }

  // Add questions for each aptitude topic
  for (const t of topics) {
    const tName = typeof t === 'string' ? t : t.topic;
    if (!tName) continue;
    const key = tName.toLowerCase().trim();
    const matches = topicQuestionMap[key] || [
      {
        skillOrTopic: tName,
        category: 'mcq',
        type: 'mcq',
        title: `${tName} Practice Question`,
        prompt: `Solve the following aptitude question for ${tName}.`,
        difficulty: 'medium',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: '0',
        explanation: 'Review the foundational principles of this topic to determine the correct result.',
      },
    ];

    for (const q of matches) {
      questions.push({
        ...q,
        companyId,
        isSeeded: true,
      });
    }
  }

  return questions;
}

