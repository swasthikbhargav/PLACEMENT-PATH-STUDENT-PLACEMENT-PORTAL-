import {googleFormUrl,APPLICATION_STAGES} from '../shared/driveTracking.js';
import mongoose from 'mongoose';
const userSchema=new mongoose.Schema({regNo:{type:String,unique:true,sparse:true},email:{type:String,required:true,unique:true},password:{type:String,required:true,select:false},name:{type:String,required:true},role:{type:String,enum:['student','admin'],default:'student'},department:{type:String,enum:['CSE','AIML','CSD','IT','AIDS','EEE','ECE','Placement Cell'],default:'CSD'},batch:{type:String,default:'2027'},cgpa:{type:Number,min:0,max:10,default:null},backlogs:{type:Number,min:0,default:null},branch:String,section:String,tenthPercentage:{type:Number,min:0,max:100},twelfthPercentage:{type:Number,min:0,max:100},phone:String,skills:[String],certifications:String,projects:String,internships:String,practice:mongoose.Schema.Types.Mixed,certificates:[mongoose.Schema.Types.Mixed],resumeProfile:mongoose.Schema.Types.Mixed,completed:[String],onboarded:{type:Boolean,default:false},progress:{type:mongoose.Schema.Types.Mixed,default:{}},results:[mongoose.Schema.Types.Mixed],analysis:mongoose.Schema.Types.Mixed},{timestamps:true,toJSON:{virtuals:true,transform:(doc,ret)=>{delete ret.password;delete ret.__v;return ret}}});
export const User=mongoose.model('User',userSchema);

const companyPrepSchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  domain: { type: String, default: 'Software Engineering' },
  requiredSkills: [{ skill: { type: String, required: true }, weight: { type: Number, default: 1 }, priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' } }],
  aptitudeTopics: [{ topic: { type: String, required: true }, weight: { type: Number, default: 1 }, priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' } }],
  interviewPatterns: [{ roundName: { type: String, required: true }, pattern: { type: String, default: '' }, focusAreas: [String], sampleQuestions: [String] }],
  readinessWeight: {
    skillsWeight: { type: Number, default: 50 },
    topicsWeight: { type: Number, default: 50 },
  },
  materials: [{
    title: { type: String, required: true },
    filename: String,
    fileType: String,
    fileData: String,
    fileSize: Number,
    uploadedAt: { type: Date, default: Date.now },
  }],
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const userPrepProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPrep', required: true },
  completedSkills: [{ type: String }],
  completedTopics: [{ type: String }],
  readinessPercentage: { type: Number, default: 0, min: 0, max: 100 },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });
userPrepProgressSchema.index({ userId: 1, companyId: 1 }, { unique: true });

const mockInterviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true },
  role: { type: String, required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPrep' },
  interviewType: { type: String, enum: ['technical', 'hr', 'behavioral', 'mixed'], default: 'mixed' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  questionCount: { type: Number, default: 5, min: 1, max: 20 },
  status: { type: String, enum: ['created', 'in_progress', 'completed'], default: 'created' },
  questions: [{ questionId: { type: String, required: true }, type: { type: String, enum: ['technical', 'hr', 'behavioral', 'mixed'], required: true }, prompt: { type: String, required: true }, expectedSkills: [String], difficulty: { type: String, default: 'beginner' } }],
  responses: [{ questionId: { type: String, required: true }, answerText: { type: String, default: '' }, audioUrl: { type: String, default: '' }, submittedAt: { type: Date, default: Date.now } }],
  feedback: {
    overallScore: { type: Number, default: 0, min: 0, max: 100 },
    strengths: [String],
    improvements: [String],
    summary: { type: String, default: '' },
    detailedFeedback: { type: mongoose.Schema.Types.Mixed, default: {} },
    perQuestionFeedback: [{ questionId: String, score: Number, strengths: [String], weaknesses: [String], missingConcepts: [String], improvementSuggestions: String, exampleStrongerAnswer: String, starAssessment: String }],
    technicalAccuracy: { type: Number, default: 0 },
    relevance: { type: Number, default: 0 },
    clarity: { type: Number, default: 0 },
    completeness: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
  },
  timeTakenSeconds: { type: Number, default: 0 },
  disclaimer: { type: String, default: 'Questions are AI-generated for practice purposes and do not represent official company interview questions.' },
}, { timestamps: true });

const companyPracticeQuestionSchema = new mongoose.Schema({
  questionId: { type: String, required: true },
  category: { type: String, required: true },
  topic: { type: String, default: '' },
  type: { type: String, enum: ['mcq', 'subjective', 'coding', 'sql', 'pseudocode'], default: 'mcq' },
  prompt: { type: String, required: true },
  options: [String],
  answer: { type: String, default: '' },
  explanation: { type: String, default: '' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  marks: { type: Number, default: 1 },
  sampleInput: { type: String, default: '' },
  sampleOutput: { type: String, default: '' },
  constraints: { type: String, default: '' },
  codeTemplate: { type: String, default: '' },
}, { _id: true });

const companyPracticeSetSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPrep', required: true },
  category: { type: String, required: true },
  setNumber: { type: Number, default: 1 },
  title: { type: String, default: '' },
  instructions: { type: String, default: '' },
  published: { type: Boolean, default: true },
  questionCount: { type: Number, default: 10 },
  timeLimitMinutes: { type: Number, default: 25 },
  questions: [companyPracticeQuestionSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const companyPracticeAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPrep', required: true },
  setId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPracticeSet', required: true },
  category: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  timeLimitMinutes: { type: Number, default: 30 },
  timeTakenSeconds: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  correctCount: { type: Number, default: 0 },
  incorrectCount: { type: Number, default: 0 },
  unansweredCount: { type: Number, default: 0 },
  weakTopics: [String],
  answers: [{ questionId: { type: String, required: true }, selectedOption: { type: String, default: '' }, textAnswer: { type: String, default: '' }, markForReview: { type: Boolean, default: false }, isCorrect: { type: Boolean, default: false }, pointsAwarded: { type: Number, default: 0 } }],
  review: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export const CompanyPrep = mongoose.model('CompanyPrep', companyPrepSchema);
export const UserPrepProgress = mongoose.model('UserPrepProgress', userPrepProgressSchema);
export const MockInterview = mongoose.model('MockInterview', mockInterviewSchema);
export const CompanyPracticeSet = mongoose.model('CompanyPracticeSet', companyPracticeSetSchema);
export const CompanyPracticeAttempt = mongoose.model('CompanyPracticeAttempt', companyPracticeAttemptSchema);

const companyQuestionSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPrep', required: true },
  skillOrTopic: { type: String, required: true },
  category: { type: String, enum: ['programming', 'mcq'], required: true },
  type: { type: String, enum: ['coding', 'mcq'], default: 'mcq' },
  title: { type: String, required: true },
  prompt: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  isSeeded: { type: Boolean, default: false },
  options: [{ type: String }],
  correctAnswer: { type: String },
  explanation: { type: String, default: '' },
  starterCode: { type: String, default: '' },
  language: { type: String, default: 'javascript' },
  sampleInput: { type: String, default: '' },
  sampleOutput: { type: String, default: '' },
  testCases: [{
    input: { type: String, default: '' },
    expectedOutput: { type: String, default: '' },
  }],
}, { timestamps: true });

export const CompanyQuestion = mongoose.model('CompanyQuestion', companyQuestionSchema);

export const Drive=mongoose.model('Drive',new mongoose.Schema({seedId:{type:String,unique:true,sparse:true},name:{type:String,required:true},role:{type:String,required:true},package:{type:Number,required:true,min:0},cgpa:{type:Number,min:0,max:10,required:true},branches:[String],skills:[String],date:{type:String,required:true},location:String,description:String,eligibilityCriteria:{type:String,maxLength:2000,default:''},googleFormUrl:{type:String,default:'',validate:{validator:value=>{try{googleFormUrl(value);return true}catch{return false}},message:'Invalid Google Forms URL'}},initial:String,color:String,type:String},{toJSON:{virtuals:true}}));
const appSchema=new mongoose.Schema({studentId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},studentName:String,department:String,driveId:{type:mongoose.Schema.Types.ObjectId,ref:'Drive'},company:String,role:String,package:Number,regNo:String,email:String,branch:String,section:String,cgpa:Number,tenthPercentage:Number,twelfthPercentage:Number,isDemo:{type:Boolean,default:false},resumeScore:Number,registrationSource:{type:String,enum:['platform','self_reported_google_form'],default:'platform'},isEliminated:{type:Boolean,default:false},eliminatedAtRound:{type:String,default:''},history:[{roundName:{type:String,required:true,maxLength:120},date:{type:Date,required:true},result:{type:String,enum:APPLICATION_STAGES,required:true}}],status:{type:String,enum:APPLICATION_STAGES,default:'Applied'},date:{type:Date,default:Date.now}},{toJSON:{virtuals:true}});appSchema.index({studentId:1,driveId:1},{unique:true});export const Application=mongoose.model('Application',appSchema);

export const Material=mongoose.model('Material',new mongoose.Schema({title:{type:String,required:true,maxLength:180},category:{type:String,required:true},kind:String,domain:String,text:String,source:String,year:String,filename:String,fileData:String,pdfUrl:String,seedId:{type:String,unique:true,sparse:true}},{timestamps:true,toJSON:{virtuals:true}}));

export const Content=mongoose.model('Content',new mongoose.Schema({key:{type:String,unique:true},value:mongoose.Schema.Types.Mixed}));
