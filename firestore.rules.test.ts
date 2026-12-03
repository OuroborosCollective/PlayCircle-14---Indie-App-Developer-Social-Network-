import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Static & structural security rule verification matching security_spec.md Dirty Dozen
test('firestore rules enforce default-deny, email_verified, and validation helpers', () => {
  const rules = fs.readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /rules_version = '2';/);
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /isValidId\(/);
  assert.match(rules, /isValidUserPublic\(incoming\(\)\)/);
  assert.match(rules, /isValidUserPrivate\(incoming\(\)\)/);
  assert.match(rules, /isValidIndieApp\(incoming\(\)\)/);
  assert.match(rules, /isValidAppTester\(incoming\(\)\)/);
  assert.match(rules, /isValidAppReview\(incoming\(\)\)/);
  assert.match(rules, /isValidNotification\(incoming\(\)\)/);
  assert.match(rules, /isValidErrorLog\(incoming\(\)\)/);
  // Approved tester gate on reviews
  assert.match(rules, /testers\/\$\(request\.auth\.uid\)\)\.data\.status in \['approved', 'active', 'completed'\]/);
  // Accepted workspace gate on collab tasks
  assert.match(rules, /isValidCollabWorkspace\(incoming\(\)\)/);
  assert.match(rules, /isValidCollabTask\(incoming\(\)\)/);
  assert.match(rules, /collabWorkspaces\/\$\(collabId\)\)\.data\.status == 'accepted'/);
  // Circles, votes, comments
  assert.match(rules, /isValidCirclePost\(incoming\(\)\)/);
  assert.match(rules, /'videoUrl'/);
  assert.match(rules, /isValidCircleVote\(incoming\(\)\)/);
  assert.match(rules, /isValidCircleComment\(incoming\(\)\)/);
  assert.match(rules, /existing\(\)\.circleId == circleId/);
  // Null-resource guards on get rules so existence checks do not throw permission denied
  assert.match(rules, /resource == null \|\| existing\(\)\.uid == userId/);
  assert.match(rules, /resource == null \|\| existing\(\)\.participantA == request\.auth\.uid/);
  assert.match(rules, /resource == null \|\| existing\(\)\.status in \['published', 'archived'\]/);
  // Terminal state lock on completed apps
  assert.match(rules, /existing\(\)\.status != 'completed'/);
  // No blanket allow list: if isSignedIn();
  assert.equal(/allow list:\s*if\s*isSignedIn\(\)\s*;/.test(rules), false);
});

