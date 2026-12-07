# setup GOOGLE OAuth 
- WHY WE USE OAUTH
 - suppose u have a application normally
 - u setup authentication by own and store in DB 
 - while user registration cridentiala are taken from user and  saved in DB / while login u check cridential from DB 
 # NOW IF U R USING GOOGLE AUTH
 - while registration 
# bring data from googleOauth server
 now the flow happnes 


## Google OAuth 2.0 Data Flow

+--------+                               +---------------+

|        | --(1) Click "Login/Connect"-> |               |
|        |                               |  Your App     |
|        | <-(2) Redirect to Google----- |  (Client)     |
|        |       (client_id, scopes)     |               |
|        |                               +---------------+
|        |                                       |
|        |                               (5) Exchange Auth Code
|  User  |                                 + Client Secret
| (Owner)|                                       |
|        |                                       v
|        |                               +---------------+
|        | --(3) Login & Grant Consent-> |    Google     |
|        |                               |  Auth Server  |
|        | <-(4) Redirect w/ Auth Code-- |               |
+--------+       (to your callback URL)  +---------------+
                                                 |
                                         (6) Return Access Token
                                           & Refresh Token
                                                 |
                                                 v
+---------------+                        +---------------+

|    Google     | <-(7) API Request----- |               |
|  Resource API |       (Bearer Token)   |  Your App     |
| (Drive, Gmail,|                        |  (Backend)    |
|  Contacts...) | --(8) Return User Data->|               |
+---------------+                        +---------------+

### Step-by-Step Breakdown
1. **User Action:** The user clicks "Login with Google" or "Connect Google Account" in your app.
2. **Authorization Request:** Your app redirects the user's browser to Google's `/auth` endpoint with your `client_id`, `redirect_uri`, `state` (for CSRF security), and requested `scopes` (e.g., email, contacts, drive).
3. **Authentication & Consent:** The user logs into Google and approves the requested permissions on the consent screen.
4. **Authorization Code:** Google redirects the user back to your app's callback URL with a short-lived, one-time `code`.
5. **Token Exchange (Server-to-Server):** Your backend server sends the `code`, `client_id`, and `client_secret` directly to Google's `/token` endpoint. *(This happens securely on the backend so tokens are never exposed in the browser).*
6. **Tokens Issued:** Google validates the request and responds with an `access_token` (short-lived) and an optional `refresh_token` (long-lived).
7. **Data Request:** Your backend calls the relevant Google API (Resource Server) and attaches the `access_token` in the `Authorization: Bearer <token>` header.
8. **Data Delivery:** Google verifies the token and scope, then returns the requested user data to your app.


# how to setup - 
- go to google cloud console --> api services ---> cridentials - > create cridentials  auth concent screen 
-- set authorized redirect uri -- auth/gogle/callback API REMEMBER 


 npm i express morgan dotenv passport passport-google-oauth20
 passpoet is a library that can be used in all thiongs of authentication in node go to passport 539 stratagy - that y passport and  passport-google-oauth20