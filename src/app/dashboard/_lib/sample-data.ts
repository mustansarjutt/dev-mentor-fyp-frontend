import type { ApplicationStatus, DashboardRole } from "./viewer";

export type AvatarTone = "brand" | "light" | "deep" | "navy" | "sky";

export type Person = {
  name: string;
  initials: string;
  tone: AvatarTone;
};

export type Mentor = Person & {
  title: string;
};

export type NoteKind = "Bug" | "Suggestion" | "Comment";

export type ReviewNote = {
  line: number;
  author: "ai" | "mentor";
  kind: NoteKind;
  text: string;
};

export type MentorReview =
  | { status: "none" }
  | { status: "waiting" }
  | { status: "in-progress"; mentor: Mentor; startedLabel: string }
  | { status: "done"; mentor: Mentor; summary: string };

export type Snippet = {
  id: string;
  title: string;
  tags: string[];
  postedLabel: string;
  aiReviewed: boolean;
  review: MentorReview;
  code: string;
  notes: ReviewNote[];
};

export type Conversation = {
  person: Person;
  preview: string;
  timeLabel: string;
  unread: number;
};

export type Thread = {
  id: string;
  title: string;
  tags: string[];
  meta: string;
};

export type Question = {
  id: string;
  author: Person;
  timeLabel: string;
  title: string;
  excerpt: string;
  tags: string[];
  replies: number;
  mentionsYou?: boolean;
};

export type Answer = {
  id: string;
  title: string;
  excerpt: string;
  tags: string[];
  helpfulCount: number;
  answeredLabel: string;
};

export type QueueItem = {
  id: string;
  title: string;
  author: Person;
  tags: string[];
  waitingLabel: string;
  bugs: number;
  suggestions: number;
};

export type Thanks = {
  person: Person;
  text: string;
  timeLabel: string;
};

export type NotificationIcon = "user" | "mail" | "document" | "code" | "shield";

export type Notification = {
  id: string;
  icon: NotificationIcon;
  text: string;
  timeLabel: string;
  unread: boolean;
};

const SARA: Mentor = {
  name: "Sara Mensah",
  initials: "SM",
  tone: "light",
  title: "Senior mentor · React",
};
const DANIEL: Mentor = {
  name: "Daniel Okafor",
  initials: "DO",
  tone: "brand",
  title: "Senior mentor · Node.js",
};
const KEN: Mentor = {
  name: "Ken Watanabe",
  initials: "KW",
  tone: "sky",
  title: "Senior mentor · Python",
};

const AISHA: Person = { name: "Aisha Khan", initials: "AK", tone: "light" };
const LEO: Person = { name: "Leo Martins", initials: "LM", tone: "brand" };
const MEI: Person = { name: "Mei Lin", initials: "ML", tone: "sky" };
const GRACE: Person = { name: "Grace Owusu", initials: "GO", tone: "deep" };
const OMAR: Person = { name: "Omar Haddad", initials: "OH", tone: "navy" };
const CHIDI: Person = { name: "Chidi Eze", initials: "CE", tone: "deep" };

export const SNIPPETS: Snippet[] = [
  {
    id: "s1",
    title: "useDebounce hook fires on every keystroke",
    tags: ["React", "TypeScript"],
    postedLabel: "Posted 2h ago",
    aiReviewed: true,
    review: {
      status: "in-progress",
      mentor: SARA,
      startedLabel: "Started 12 minutes ago",
    },
    code: `export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
  }, [value]);

  return debounced;
}`,
    notes: [
      {
        line: 5,
        author: "ai",
        kind: "Bug",
        text: "The timeout is never cleared, so earlier keystrokes still fire. Return () => clearTimeout(id) from the effect.",
      },
      {
        line: 6,
        author: "ai",
        kind: "Suggestion",
        text: "Add delay to the dependency array so a new delay takes effect.",
      },
    ],
  },
  {
    id: "s2",
    title: "JWT auth middleware for Express",
    tags: ["Node.js", "Express"],
    postedLabel: "Posted yesterday",
    aiReviewed: true,
    review: {
      status: "done",
      mentor: DANIEL,
      summary:
        "Solid structure. Fix the status code, move the secret to an env var, then add a test for the expired-token path.",
    },
    code: `export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    req.user = jwt.verify(token, "dev-secret");
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}`,
    notes: [
      {
        line: 4,
        author: "ai",
        kind: "Bug",
        text: "Hard-coded secret. Read it from process.env.JWT_SECRET instead.",
      },
      {
        line: 7,
        author: "mentor",
        kind: "Comment",
        text: "A missing or expired token is a client error, so return 401. Send a generic message rather than err.message.",
      },
    ],
  },
  {
    id: "s3",
    title: "Paginating a Django queryset",
    tags: ["Python", "Django"],
    postedLabel: "Posted 3 days ago",
    aiReviewed: true,
    review: {
      status: "done",
      mentor: KEN,
      summary:
        "Nice refactor! With Paginator and .only() this view is ready. Add a test for an out-of-range page next.",
    },
    code: `def recent_posts(request):
    page = int(request.GET.get("page", 1))
    posts = Post.objects.order_by("-created_at")
    start = (page - 1) * 20
    return posts[start:start + 20]`,
    notes: [
      {
        line: 2,
        author: "ai",
        kind: "Bug",
        text: "int() raises ValueError for ?page=abc. Django's Paginator handles invalid pages for you.",
      },
      {
        line: 3,
        author: "mentor",
        kind: "Comment",
        text: 'Add .only("id", "title", "created_at") so the list doesn\'t load every post body.',
      },
    ],
  },
  {
    id: "s4",
    title: "Flattening nested arrays without recursion",
    tags: ["JavaScript"],
    postedLabel: "Posted 4 days ago",
    aiReviewed: true,
    review: { status: "waiting" },
    code: `function flatten(input) {
  const stack = [...input];
  const result = [];
  while (stack.length) {
    const next = stack.pop();
    if (Array.isArray(next)) stack.push(...next);
    else result.push(next);
  }
  return result.reverse();
}`,
    notes: [
      {
        line: 9,
        author: "ai",
        kind: "Suggestion",
        text: "This works. input.flat(Infinity) does the same in one line if you don't need to support very old browsers.",
      },
    ],
  },
  {
    id: "s5",
    title: "Counting monthly active users",
    tags: ["SQL"],
    postedLabel: "Posted last week",
    aiReviewed: true,
    review: {
      status: "done",
      mentor: DANIEL,
      summary:
        "Good catch from the AI. Also filter on event_type so background jobs don't count as activity.",
    },
    code: `SELECT DATE_TRUNC('month', created_at) AS month,
       COUNT(user_id) AS active_users
FROM events
GROUP BY 1
ORDER BY 1;`,
    notes: [
      {
        line: 2,
        author: "ai",
        kind: "Bug",
        text: "COUNT(user_id) counts events, not people. Use COUNT(DISTINCT user_id).",
      },
    ],
  },
];

/** The stacks a junior can tag a new snippet with. */
export const SNIPPET_TAGS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "Django",
  "Go",
  "SQL",
];

export const CONVERSATIONS: Record<"junior" | "mentor", Conversation[]> = {
  junior: [
    {
      person: SARA,
      preview:
        "Left two comments on your hook. The cleanup one is the important bit.",
      timeLabel: "12m",
      unread: 2,
    },
    {
      person: LEO,
      preview: "Want to pair on the auth flow this weekend?",
      timeLabel: "2h",
      unread: 1,
    },
    {
      person: { ...DANIEL, tone: "navy" },
      preview: "Glad the middleware works now. Ping me if the tests fail.",
      timeLabel: "1d",
      unread: 0,
    },
  ],
  mentor: [
    {
      person: AISHA,
      preview: "Thanks! I pushed the fix. Could you take one more look?",
      timeLabel: "8m",
      unread: 1,
    },
    {
      person: LEO,
      preview: "Is it okay if I send the follow-up snippet here?",
      timeLabel: "1h",
      unread: 1,
    },
    {
      person: { name: "DevMentor admin", initials: "DM", tone: "navy" },
      preview: "Your mentor profile is verified. Welcome aboard!",
      timeLabel: "2w",
      unread: 0,
    },
  ],
};

export const unreadCount = (conversations: Conversation[]) =>
  conversations.reduce((total, conversation) => total + conversation.unread, 0);

export const TRENDING_THREADS: Thread[] = [
  {
    id: "t1",
    title: "When should I reach for useReducer over useState?",
    tags: ["React"],
    meta: "3 replies · 40m",
  },
  {
    id: "t2",
    title: "How do you structure a Node project past 20 routes?",
    tags: ["Node.js", "Express"],
    meta: "7 replies · 2h",
  },
  {
    id: "t3",
    title: "Indexes that actually fixed your slow queries",
    tags: ["SQL"],
    meta: "9 replies · 6h",
  },
];

export const OPEN_QUESTIONS: Question[] = [
  {
    id: "q1",
    author: MEI,
    timeLabel: "40m",
    title: "When should I reach for useReducer over useState?",
    excerpt:
      "My signup form has six fields and some depend on each other. useState is getting messy, but useReducer feels like a lot of boilerplate.",
    tags: ["React"],
    replies: 3,
    mentionsYou: true,
  },
  {
    id: "q2",
    author: LEO,
    timeLabel: "2h",
    title: "How do you structure a Node project past 20 routes?",
    excerpt:
      "Everything lives in routes/ right now and the files are getting long. Do you split by feature or by layer?",
    tags: ["Node.js", "Express"],
    replies: 7,
  },
  {
    id: "q3",
    author: GRACE,
    timeLabel: "5h",
    title: "Is it worth learning TypeScript before my first job?",
    excerpt:
      "Most junior listings near me mention it. Should I learn it now or get better at plain JavaScript first?",
    tags: ["TypeScript"],
    replies: 12,
  },
];

export const YOUR_ANSWERS: Answer[] = [
  {
    id: "a1",
    title: "Why does my useEffect run twice in development?",
    excerpt:
      "That's Strict Mode mounting, unmounting and mounting again to surface missing cleanups. It doesn't happen in production builds.",
    tags: ["React"],
    helpfulCount: 23,
    answeredLabel: "2d ago",
  },
  {
    id: "a2",
    title: "Async errors skip my Express error handler",
    excerpt:
      "Express 4 doesn't catch rejected promises. Wrap async handlers, or upgrade to Express 5 where it's built in.",
    tags: ["Express"],
    helpfulCount: 17,
    answeredLabel: "4d ago",
  },
];

export const REVIEW_QUEUE: QueueItem[] = [
  {
    id: "r1",
    title: "Fetch keeps updating state after unmount",
    author: LEO,
    tags: ["React", "TypeScript"],
    waitingLabel: "3h",
    bugs: 1,
    suggestions: 1,
  },
  {
    id: "r2",
    title: "Express route responds before the DB write finishes",
    author: AISHA,
    tags: ["Node.js", "Express"],
    waitingLabel: "5h",
    bugs: 2,
    suggestions: 0,
  },
  {
    id: "r3",
    title: "Typing a generic API client",
    author: MEI,
    tags: ["TypeScript"],
    waitingLabel: "1d",
    bugs: 0,
    suggestions: 3,
  },
  {
    id: "r4",
    title: "Paginating a Django REST endpoint",
    author: GRACE,
    tags: ["Python", "Django"],
    waitingLabel: "1d",
    bugs: 1,
    suggestions: 1,
  },
  {
    id: "r5",
    title: "Go worker pool leaks goroutines on shutdown",
    author: OMAR,
    tags: ["Go"],
    waitingLabel: "1d",
    bugs: 1,
    suggestions: 2,
  },
  {
    id: "r6",
    title: "Validating nested DTOs in Spring Boot",
    author: CHIDI,
    tags: ["Java", "Spring Boot"],
    waitingLabel: "2d",
    bugs: 0,
    suggestions: 2,
  },
];

/** Queue items tagged with at least one technology the mentor knows. */
export const matchQueue = (expertise: string[]) =>
  REVIEW_QUEUE.filter((item) => item.tags.some((tag) => expertise.includes(tag)));

export const RECENT_THANKS: Thanks[] = [
  {
    person: AISHA,
    text: "Your note about 401 vs 500 finally made status codes click for me.",
    timeLabel: "2d",
  },
  {
    person: LEO,
    text: "The cleanup-function walkthrough fixed three other hooks in my project.",
    timeLabel: "4d",
  },
  {
    person: MEI,
    text: "Saved me hours on the generics question. Thank you!",
    timeLabel: "1w",
  },
];

export const MENTOR_IMPACT = {
  headline: "You've helped 38 developers this year",
  detail: "Your reviews and community answers were marked helpful 412 times.",
  stats: [
    { value: "126", label: "Reviews given" },
    { value: "57", label: "Community answers" },
    { value: "94%", label: "Reviews marked helpful" },
    { value: "38", label: "Developers helped" },
  ],
  streakDays: 12,
};

export const ACTIVITY_WEEK: Record<"junior" | "mentor", boolean[]> = {
  junior: [false, true, true, true, true, true, true],
  mentor: [true, true, true, true, true, true, true],
};

export const JUNIOR_STREAK_DAYS = 6;

const NOTIFICATIONS: Record<"junior" | "mentor", Notification[]> = {
  junior: [
    {
      id: "n1",
      icon: "user",
      text: "Sara Mensah started reviewing your useDebounce hook.",
      timeLabel: "12m",
      unread: true,
    },
    {
      id: "n2",
      icon: "mail",
      text: "Leo Martins sent you a message.",
      timeLabel: "2h",
      unread: true,
    },
    {
      id: "n3",
      icon: "document",
      text: "Daniel Okafor finished reviewing your JWT middleware.",
      timeLabel: "1d",
      unread: true,
    },
    {
      id: "n4",
      icon: "code",
      text: "AI review ready on “Flattening nested arrays without recursion”.",
      timeLabel: "4d",
      unread: false,
    },
  ],
  mentor: [
    {
      id: "n1",
      icon: "user",
      text: "Aisha Khan marked your review as helpful.",
      timeLabel: "8m",
      unread: true,
    },
    {
      id: "n2",
      icon: "code",
      text: "New snippets match your stack.",
      timeLabel: "1h",
      unread: true,
    },
    {
      id: "n3",
      icon: "mail",
      text: "Mei Lin mentioned you in Community.",
      timeLabel: "3h",
      unread: false,
    },
  ],
};

const APPLICATION_NOTIFICATIONS: Record<ApplicationStatus, Notification> = {
  pending: {
    id: "n1",
    icon: "shield",
    text: "We received your mentor application. Expect a decision within 2 business days.",
    timeLabel: "2d",
    unread: true,
  },
  rejected: {
    id: "n1",
    icon: "shield",
    text: "An admin has reviewed your mentor application.",
    timeLabel: "1d",
    unread: true,
  },
  "not-submitted": {
    id: "n1",
    icon: "shield",
    text: "Finish your mentor application so an admin can verify you.",
    timeLabel: "2d",
    unread: true,
  },
};

export function notificationsFor(
  role: DashboardRole,
  applicationStatus: ApplicationStatus = "pending",
): Notification[] {
  if (role !== "applicant") return NOTIFICATIONS[role];
  return [
    APPLICATION_NOTIFICATIONS[applicationStatus],
    {
      id: "n2",
      icon: "mail",
      text: "Your email address is verified.",
      timeLabel: "2d",
      unread: false,
    },
  ];
}
