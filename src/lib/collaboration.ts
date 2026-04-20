import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  getDoc,
  getDocs,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { Task, Project, UserProfile, Comment } from '../types';

export const CollaborationService = {
  // Profiles
  async getProfile(uid: string) {
    const docRef = doc(db, 'profiles', uid);
    return getDoc(docRef);
  },

  async updateProfile(uid: string, profile: Partial<UserProfile>) {
    const docRef = doc(db, 'profiles', uid);
    await setDoc(docRef, profile, { merge: true });
  },

  async getUserByEmail(email: string) {
    const q = query(collection(db, 'profiles'), where('email', '==', email));
    const querySnap = await getDocs(q);
    return querySnap.docs.map(d => ({ ...d.data(), uid: d.id } as UserProfile))[0] || null;
  },

  // Projects
  async createProject(project: Omit<Project, 'id'>) {
    return addDoc(collection(db, 'projects'), {
      ...project,
      createdAt: new Date().toISOString()
    });
  },

  subscribeToProjects(userId: string, callback: (projects: Project[]) => void) {
    const q = query(
      collection(db, 'projects'),
      where('memberIds', 'array-contains', userId)
    );
    return onSnapshot(q, (snapshot) => {
      const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      callback(projects);
    });
  },

  // Tasks
  async createTask(projectId: string, task: Omit<Task, 'id'>) {
    return addDoc(collection(db, 'projects', projectId, 'tasks'), {
      ...task,
      projectId,
      createdAt: new Date().toISOString()
    });
  },

  subscribeToTasks(projectId: string, callback: (tasks: Task[]) => void) {
    const q = query(
      collection(db, 'projects', projectId, 'tasks'),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      callback(tasks);
    });
  },

  async updateTask(projectId: string, taskId: string, updates: Partial<Task>) {
    const docRef = doc(db, 'projects', projectId, 'tasks', taskId);
    await updateDoc(docRef, updates);
  },

  async updateProject(projectId: string, updates: Partial<Project>) {
    const docRef = doc(db, 'projects', projectId);
    await updateDoc(docRef, updates);
  },

  // Comments
  async addComment(projectId: string, taskId: string, comment: Omit<Comment, 'id'>) {
    return addDoc(collection(db, 'projects', projectId, 'tasks', taskId, 'comments'), {
      ...comment,
      createdAt: new Date().toISOString()
    });
  },

  subscribeToComments(projectId: string, taskId: string, callback: (comments: Comment[]) => void) {
    const q = query(
      collection(db, 'projects', projectId, 'tasks', taskId, 'comments'),
      orderBy('createdAt', 'asc')
    );
    return onSnapshot(q, (snapshot) => {
      const comments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
      callback(comments);
    });
  }
};
