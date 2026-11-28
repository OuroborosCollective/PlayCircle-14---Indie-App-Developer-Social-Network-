export type UserRole = 'tester' | 'developer' | 'moderator' | 'admin';

export type AppCampaignStatus = 'recruiting' | 'active_14d' | 'completed' | 'archived';

export type TesterStatus = 'pending' | 'approved' | 'active' | 'completed';

export type NotificationType =
  | 'test_request'
  | 'tester_approved'
  | 'review_added'
  | 'system_alert'
  | 'milestone'
  | 'collab_request'
  | 'collab_accepted';

export type ErrorSeverity = 'info' | 'warning' | 'critical';

export type CollabWorkspaceStatus = 'pending' | 'accepted' | 'declined' | 'archived';

export const VALIDATION_LIMITS = {
  DISPLAY_NAME_MIN: 2,
  DISPLAY_NAME_MAX: 80,
  HANDLE_MIN: 2,
  HANDLE_MAX: 40,
  HANDLE_PATTERN: /^[a-zA-Z0-9_.]+$/,
  BIO_MAX: 400,
  DEV_CONSOLE_ID_MAX: 120,
  DEV_URL_MAX: 300,
  DEVICE_MODEL_MAX: 80,
  ANDROID_VERSION_MAX: 30,
  INTERESTS_MAX: 10,
  GITHUB_LOGIN_MAX: 40,
  GITHUB_REPO_MAX: 140,
  APP_TITLE_MIN: 2,
  APP_TITLE_MAX: 100,
  PACKAGE_NAME_MIN: 3,
  PACKAGE_NAME_MAX: 150,
  PACKAGE_NAME_PATTERN: /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/,
  PLAY_OPT_IN_MIN: 10,
  PLAY_OPT_IN_MAX: 400,
  APP_DESC_MIN: 10,
  APP_DESC_MAX: 2000,
  TESTING_FOCUS_MAX: 500,
  VIDEO_URL_MAX: 500,
  REVIEW_FEEDBACK_MIN: 10,
  REVIEW_FEEDBACK_MAX: 1500,
  BUG_REPORT_MAX: 1000,
  COMMENT_MAX: 600,
  GROUP_NAME_MIN: 2,
  GROUP_NAME_MAX: 80,
  GROUP_DESC_MAX: 400,
  DM_MAX: 1200,
  COLLAB_MSG_MIN: 5,
  COLLAB_MSG_MAX: 800,
  COLLAB_NOTES_MAX: 2000,
  TASK_TITLE_MIN: 2,
  TASK_TITLE_MAX: 160,
  CIRCLE_BODY_MIN: 1,
  CIRCLE_BODY_MAX: 1000,
  CIRCLE_HASHTAGS_MAX: 10,
  CIRCLE_HASHTAG_LEN_MAX: 40,
  CIRCLE_IMAGE_URL_MAX: 500,
  CIRCLE_LINK_URL_MAX: 400,
  CIRCLE_COMMENT_MIN: 1,
  CIRCLE_COMMENT_MAX: 600,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface UserPublicProfile {
  uid: string;
  displayName: string;
  handle: string;
  photoURL?: string;
  bio?: string;
  developerConsoleId?: string;
  playDeveloperUrl?: string;
  deviceModel?: string;
  androidVersion?: string;
  interests?: string[];
  role: UserRole;
  xp: number;
  qualityPoints?: number;
  feedbackQualityAvg?: number;
  githubLogin?: string;
  githubProfileUrl?: string;
  testsCompleted: number;
  reviewsWritten: number;
  appsSubmitted: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  emailNotifications: boolean;
  dsgvoConsentAt?: string;
  updatedAt?: string;
}

export interface RbacRoleConfig {
  roleId: UserRole;
  label: string;
  permissions: string[];
  updatedBy: string;
  updatedAt?: string;
}

export interface IndieApp {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerHandle: string;
  title: string;
  packageName: string;
  category: string;
  playOptInUrl: string;
  description: string;
  testingFocus?: string;
  videoUrl?: string;
  githubRepoFullName?: string;
  githubRepoUrl?: string;
  apkCollabOpen?: boolean;
  status: AppCampaignStatus;
  targetTesters: number;
  testersCount: number;
  qualityScore: number;
  commentsCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppTester {
  id: string;
  userId: string;
  appId: string;
  appOwnerId: string;
  displayName: string;
  handle: string;
  groupName?: string;
  status: TesterStatus;
  daysCompleted: number;
  joinedAt?: string;
  updatedAt?: string;
}

export interface AppReview {
  id: string;
  reviewerId: string;
  reviewerName: string;
  appId: string;
  rating: number;
  deviceInfo?: string;
  feedback: string;
  bugReport?: string;
  qualityPoints?: number;
  createdAt?: string;
}

export interface AppComment {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  body: string;
  createdAt?: string;
}

export interface TesterGroup {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  category: string;
  isPrivate: boolean;
  membersCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GroupMessage {
  id: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt?: string;
}

export interface Conversation {
  id: string;
  participantA: string;
  participantB: string;
  participantAName: string;
  participantBName: string;
  lastMessage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  participantA: string;
  participantB: string;
  body: string;
  createdAt?: string;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt?: string;
}

export interface ErrorLogEntry {
  id: string;
  reporterId: string;
  appId?: string;
  severity: ErrorSeverity;
  source: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt?: string;
  updatedAt?: string;
}

export interface RewardBadge {
  id: string;
  title: string;
  description: string;
  criteria: string;
  minXp: number;
  unlocked: boolean;
}

export interface CollabWorkspace {
  id: string;
  appId: string;
  appTitle: string;
  ownerId: string;
  ownerName: string;
  ownerGithubLogin?: string;
  requesterId: string;
  requesterName: string;
  requesterGithubLogin?: string;
  repoFullName?: string;
  repoUrl?: string;
  message: string;
  linkedWorkflows?: string[];
  sharedWorkspaceNotes?: string;
  status: CollabWorkspaceStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CollabTask {
  id: string;
  ownerId: string;
  requesterId: string;
  authorId: string;
  authorName: string;
  title: string;
  workflowName?: string;
  status: 'todo' | 'in_progress' | 'done';
  createdAt?: string;
  updatedAt?: string;
}

export interface GitHubUserInfo {
  login: string;
  name?: string;
  avatarUrl?: string;
  htmlUrl: string;
  publicRepos?: number;
}

export interface GitHubRepoSummary {
  id: number;
  name: string;
  fullName: string;
  htmlUrl: string;
  description?: string;
  private: boolean;
  defaultBranch: string;
  language?: string;
  openIssuesCount: number;
  stargazersCount: number;
}

export interface GitHubWorkflowSummary {
  id: number;
  name: string;
  path: string;
  state: string;
  htmlUrl: string;
}

export interface GitHubWorkflowRunSummary {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  headBranch: string;
  htmlUrl: string;
  createdAt: string;
}

export interface GitHubReleaseSummary {
  id: number;
  tagName: string;
  name: string;
  htmlUrl: string;
  publishedAt: string;
  apkAssets: { name: string; size: number; downloadUrl: string }[];
}

export type CircleVoteType = 'up' | 'down';

export interface CirclePost {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorPhotoURL?: string;
  body: string;
  hashtags: string[];
  imageUrl?: string;
  videoUrl?: string;
  linkUrl?: string;
  linkedAppId?: string;
  linkedAppTitle?: string;
  linkedAppPackage?: string;
  status: 'published' | 'archived';
  areUpCount: number;
  areDownCount: number;
  commentsCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CircleComment {
  id: string;
  circleId: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  body: string;
  createdAt?: string;
}

