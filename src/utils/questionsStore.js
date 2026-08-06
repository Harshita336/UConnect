const STORAGE_KEY = 'questions'

const DEFAULT_QUESTIONS = [
  {
    id: 1,
    classroomId: 1,
    title: 'What is the best approach to prepare for Data Structures exam?',
    description: 'I have my Data Structures exam coming up in two weeks. I\'m struggling with advanced topics like segment trees and dynamic programming. What resources would you recommend? How should I structure my study plan?',
    tags: ['Exams', 'Coding'],
    likes: 24,
    dislikes: 0,
    askedBy: 'Rahul Kumar',
    timeAgo: '2 hours ago',
    userId: 'seed-q-1',
    answers: [
      {
        id: 1,
        content: 'Focus on solving problems rather than just reading theory. I recommend practicing on platforms like LeetCode and GeeksforGeeks. Start with easy problems and gradually move to medium difficulty. For segment trees, visualize the tree structure first before coding.',
        author: 'Dr. Rajesh Verma',
        timeAgo: '1 hour ago',
        upvotes: 18,
        isTeacher: true,
        userId: 'seed-q-1-a-1'
      },
      {
        id: 2,
        content: 'I found that making handwritten notes for each topic really helped me. Also, try to solve previous year question papers. For DP, the key is to identify the state and recurrence relation. Practice is everything!',
        author: 'Priya Sharma',
        timeAgo: '15 min ago',
        upvotes: 12,
        isTeacher: false,
        userId: 'seed-q-1-a-2'
      }
    ]
  },
  {
    id: 2,
    classroomId: 2,
    title: 'Any tips for campus placement interviews at tech companies?',
    description: 'I\'m preparing for campus placements and have interviews lined up with several tech companies. What should I focus on? Any specific topics or resources you\'d recommend for technical rounds?',
    tags: ['Placements', 'Coding'],
    likes: 42,
    dislikes: 0,
    askedBy: 'Priya Sharma',
    timeAgo: '5 hours ago',
    userId: 'seed-q-2',
    answers: [
      {
        id: 1,
        content: 'Practice system design questions for senior roles. For coding rounds, focus on arrays, strings, trees, and dynamic programming. Mock interviews are crucial - practice explaining your thought process clearly.',
        author: 'Prof. Anita Desai',
        timeAgo: '3 hours ago',
        upvotes: 25,
        isTeacher: true,
        userId: 'seed-q-2-a-1'
      },
      {
        id: 2,
        content: 'Don\'t forget behavioral questions! Prepare STAR format answers for common questions. Also, research the company thoroughly and prepare thoughtful questions to ask the interviewer.',
        author: 'Amit Singh',
        timeAgo: '2 hours ago',
        upvotes: 15,
        isTeacher: false,
        userId: 'seed-q-2-a-2'
      },
      {
        id: 3,
        content: 'LeetCode premium is worth it for company-specific questions. Practice coding on a whiteboard or paper, not just on computer. Time management is key during the actual interview.',
        author: 'Sneha Patel',
        timeAgo: '1 hour ago',
        upvotes: 8,
        isTeacher: false,
        userId: 'seed-q-2-a-3'
      }
    ]
  },
  {
    id: 3,
    classroomId: 3,
    title: 'How to apply for hostel room change?',
    description: 'I need to change my hostel room due to some issues with my current roommate. What\'s the proper procedure? Do I need to fill any specific forms or get approvals?',
    tags: ['Hostel'],
    likes: 12,
    dislikes: 0,
    askedBy: 'Amit Singh',
    timeAgo: '1 day ago',
    userId: 'seed-q-3',
    answers: [
      {
        id: 1,
        content: 'Visit the hostel warden\'s office first. You\'ll need to fill out a room change request form and provide a valid reason. The process usually takes 1-2 weeks depending on room availability.',
        author: 'Dr. Suresh Nair',
        timeAgo: '20 hours ago',
        upvotes: 8,
        isTeacher: true,
        userId: 'seed-q-3-a-1'
      },
      {
        id: 2,
        content: 'I went through this last semester. Make sure to have a backup plan because room changes aren\'t always approved immediately. Sometimes they ask you to try resolving issues first.',
        author: 'Rahul Kumar',
        timeAgo: '18 hours ago',
        upvotes: 4,
        isTeacher: false,
        userId: 'seed-q-3-a-2'
      }
    ]
  },
  {
    id: 4,
    classroomId: 1,
    title: 'Which clubs are best for developing leadership skills?',
    description: 'I want to develop my leadership and management skills during college. Which clubs or societies would you recommend joining? I\'m particularly interested in tech and entrepreneurship.',
    tags: ['Clubs'],
    likes: 18,
    dislikes: 0,
    askedBy: 'Sneha Patel',
    timeAgo: '1 day ago',
    userId: 'seed-q-4',
    answers: [
      {
        id: 1,
        content: 'Student Council and Entrepreneurship Cell are excellent for leadership development. Also consider joining the Technical Society - they organize hackathons and tech events which require strong organizational skills.',
        author: 'Prof. Anita Desai',
        timeAgo: '22 hours ago',
        upvotes: 12,
        isTeacher: true,
        userId: 'seed-q-4-a-1'
      },
      {
        id: 2,
        content: 'Drama Club might sound unrelated, but it really helps with public speaking and confidence. Event Management Committee is also great for learning project management and team coordination.',
        author: 'Priya Sharma',
        timeAgo: '20 hours ago',
        upvotes: 6,
        isTeacher: false,
        userId: 'seed-q-4-a-2'
      },
      {
        id: 3,
        content: 'Don\'t overlook sports clubs! Being a team captain or organizing sports events teaches valuable leadership lessons. Plus, it\'s a great way to network with students from different departments.',
        author: 'Amit Singh',
        timeAgo: '18 hours ago',
        upvotes: 9,
        isTeacher: false,
        userId: 'seed-q-4-a-3'
      }
    ]
  }
]

const normalizeQuestions = (questions) => {
  const usedIds = new Set()
  const baseId = Date.now()

  return (questions || []).map((question, index) => {
    let normalizedId = question?.id != null ? String(question.id) : String(baseId + index)
    while (usedIds.has(normalizedId)) {
      normalizedId = `${normalizedId}-${index}`
    }
    usedIds.add(normalizedId)

    const reactions =
      question.reactions && typeof question.reactions === 'object' && !Array.isArray(question.reactions)
        ? question.reactions
        : {}

    const likes = Number.isFinite(question.likes)
      ? question.likes
      : Number.isFinite(question.upvotes)
        ? question.upvotes
        : 0

    return {
      ...question,
      id: normalizedId,
      classroomId: question.classroomId ?? null,
      userId: question.userId ?? 'unknown-user',
      likes,
      dislikes: Number.isFinite(question.dislikes) ? question.dislikes : 0,
      reactions,
      answers: Array.isArray(question.answers) ? question.answers : [],
    }
  })
}
export const loadQuestions = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    if (!Array.isArray(stored) || !stored.length) {
      const legacy = JSON.parse(localStorage.getItem('uconnect-questions')) || []
      if (Array.isArray(legacy) && legacy.length) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy))
        localStorage.removeItem('uconnect-questions')
        return normalizeQuestions(legacy)
      }
      return normalizeQuestions(DEFAULT_QUESTIONS)
    }
    return normalizeQuestions(stored)
  } catch {
    return normalizeQuestions(DEFAULT_QUESTIONS)
  }
}

export const saveQuestions = (questions) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeQuestions(questions)))
}
