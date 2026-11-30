CampusFix frontend update

Design preservation:
- Existing CSS files, colours, typography, spacing, images, and shared components were not changed.
- Only authentication logic, API status-update support, and the Admin Dashboard behaviour were changed.

Files changed:
- src/auth/cognito.js (new): Cognito authorization-code + PKCE flow.
- src/App.jsx: processes the Cognito callback and returns the user to #/admin.
- src/api/issuesApi.js: adds authenticated PATCH /issues/{issueId}.
- src/components/AdminDashboardPage.jsx: adds admin sign-in/out and status controls using existing classes/styles.

Cognito values configured from the supplied screenshots/URL:
- Domain: https://ap-southeast-2006qgynb2.auth.ap-southeast-2.amazoncognito.com
- App client ID: 2qbbs5pv9c7aogtr9ogctbrrcn
- Redirect URI: https://main.d1n9uq4g3q2q6f.amplifyapp.com/

To deploy:
1. Replace your existing frontend folder with this frontend folder (or copy the changed files into the same paths).
2. From frontend/, run: npm ci
3. Run: npm run build
4. Commit/push the changes to the branch connected to Amplify, or upload the built dist/ using your existing deployment workflow.
5. After Amplify deploys, open https://main.d1n9uq4g3q2q6f.amplifyapp.com/#/admin and click Admin Sign in.

The browser uses the ID token as Bearer token for PATCH, matching the API Gateway JWT authorizer audience and Lambda group check. The Lambda still performs the authoritative CampusFixAdmins group check.

Note: Build was not run in this environment because npm dependencies were not available locally and npm ci did not complete. Run npm ci and npm run build before deployment.
