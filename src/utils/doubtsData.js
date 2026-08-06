export const classData = {
  1: { name: 'Data Structures and Algorithms' },
  2: { name: 'Database Management Systems' },
  3: { name: 'Operating Systems' },
};

// Shared mock doubts source for faculty & class pages.
export const doubtsData = {
  1: [
    {
      id: 1,
      title: 'How to implement segment trees with lazy propagation?',
      description:
        "I'm having trouble understanding how lazy propagation works in segment trees. Can someone explain it with a simple example? Also, how does it help in range updates?",
      askedBy: 'Rahul Kumar',
      timeAgo: '2 hours ago',
      upvotes: 5,
      answers: [
        {
          id: 1,
          content:
            "Lazy propagation is used to defer updates to subtrees until they are needed. When you update a range, instead of updating all nodes, you mark the node with a lazy flag and propagate it down when accessing. For example, in range sum queries, you can add a value to a range by storing the increment in the lazy array.",
          author: 'Dr. Rajesh Verma',
          timeAgo: '1 hour ago',
          upvotes: 8,
          isTeacher: true,
        },
        {
          id: 2,
          content:
            "Think of it as a way to batch updates. The lazy flag tells you 'this subtree needs this update applied'. When you query a node that has lazy updates, you apply them to children and clear the flag. It's essential for efficient range updates in segment trees.",
          author: 'Priya Sharma',
          timeAgo: '30 min ago',
          upvotes: 4,
          isTeacher: false,
        },
      ],
    },
    {
      id: 2,
      title: 'Can you explain the difference between BFS and DFS with examples?',
      description:
        'I keep getting confused between Breadth-First Search and Depth-First Search. Can someone give me a clear explanation with examples of when to use each?',
      askedBy: 'Priya Sharma',
      timeAgo: '1 day ago',
      upvotes: 12,
      resolved: true,
      answers: [
        {
          id: 1,
          content:
            "BFS explores level by level using a queue - it's good for finding shortest paths in unweighted graphs. DFS goes deep first using a stack - it's better for topological sorting or detecting cycles. For example, in a maze, BFS finds the shortest path to exit, while DFS might go deep into one path first.",
          author: 'Dr. Rajesh Verma',
          timeAgo: '20 hours ago',
          upvotes: 15,
          isTeacher: true,
        },
      ],
    },
  ],
  2: [
    {
      id: 1,
      title: "What's the difference between INNER JOIN and LEFT JOIN?",
      description:
        "I'm confused about when to use INNER JOIN vs LEFT JOIN in SQL. Can someone explain with examples?",
      askedBy: 'Amit Singh',
      timeAgo: '3 hours ago',
      upvotes: 7,
      answers: [
        {
          id: 1,
          content:
            'INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matching rows from the right table (NULL for non-matches). Use INNER JOIN when you want only common data, LEFT JOIN when you want all from left table regardless of matches.',
          author: 'Prof. Anita Desai',
          timeAgo: '2 hours ago',
          upvotes: 10,
          isTeacher: true,
        },
      ],
    },
    {
      id: 2,
      title: 'How to design ER diagram for many-to-many relationships?',
      description:
        'I need help designing an ER diagram for a library system where books can be borrowed by multiple students and students can borrow multiple books. How do I handle the many-to-many relationship?',
      askedBy: 'Sneha Patel',
      timeAgo: '2 days ago',
      upvotes: 9,
      resolved: true,
      answers: [
        {
          id: 1,
          content:
            'For many-to-many relationships, you need a junction table. Create three tables: Student, Book, and Borrowing. Borrowing table will have foreign keys to both Student and Book, plus additional attributes like borrow_date, return_date.',
          author: 'Prof. Anita Desai',
          timeAgo: '1 day ago',
          upvotes: 12,
          isTeacher: true,
        },
      ],
    },
  ],
  3: [
    {
      id: 1,
      title: "How does the banker's algorithm prevent deadlock?",
      description:
        "I understand deadlock prevention but the banker's algorithm seems complex. Can someone explain how it works step by step?",
      askedBy: 'Priya Sharma',
      timeAgo: '4 hours ago',
      upvotes: 6,
      answers: [
        {
          id: 1,
          content:
            "The banker's algorithm treats processes as customers and resources as commodities. It maintains available, allocated, and maximum need matrices. Before granting a request, it checks if the system would be in a safe state after allocation. A safe state means there's a sequence where all processes can complete without deadlock.",
          author: 'Dr. Suresh Nair',
          timeAgo: '3 hours ago',
          upvotes: 9,
          isTeacher: true,
        },
      ],
    },
    {
      id: 2,
      title: "What's the difference between preemptive and non-preemptive scheduling?",
      description:
        'Can someone clarify the difference between preemptive and non-preemptive CPU scheduling algorithms with examples?',
      askedBy: 'Rahul Kumar',
      timeAgo: '1 day ago',
      upvotes: 8,
      resolved: true,
      answers: [
        {
          id: 1,
          content:
            'In preemptive scheduling, the CPU can be taken away from a running process (e.g., Round Robin, SRTF). In non-preemptive, a process runs until completion or I/O (e.g., FCFS, SJF). Preemptive is more responsive but has higher overhead due to context switching.',
          author: 'Dr. Suresh Nair',
          timeAgo: '18 hours ago',
          upvotes: 11,
          isTeacher: true,
        },
      ],
    },
  ],
};

