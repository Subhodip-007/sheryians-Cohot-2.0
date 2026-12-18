PART B --- PERSONAL EXPENSE FEATURE
5. Why the Personal Expense model was created
Once authentication was available, the next step was to create the
personal expense feature.

The key relationship is:
User
 |
 | one user can create many expenses
 |
 +---- Expense 1
 |
 +---- Expense 2
 |
 +---- Expense 3
Every expense stores the ID of its owner through userId.
Expense model fields
  Field           Purpose
  userId        Reference to the user who owns the expense
title         Expense title
amountPaise   Amount stored as an integer in paise
category      Expense category
description   Optional description
date          Date on which the expense occurred
createdAt     Document creation timestamp
updatedAt     Last update timestamp
Why store money in paise?
For Indian currency:
₹1   = 100 paise
₹100 = 10,000 paise
₹250 = 25,000 paise
Storing money as an integer avoids common floating-point precision
problems.

For example, decimal arithmetic in JavaScript can sometimes produce
results such as:
0.1 + 0.2 // 0.30000000000000004
Using integer paise makes addition and aggregation more reliable.
Convert paise into rupees only when displaying the amount.
6. Expense API routes
The personal expense API was developed around these operations:

  Method     Endpoint        Purpose
  POST     /create       Create an expense
GET      /getAll       Fetch the user's expenses
GET      /get/:id      Fetch one expense
PATCH    /edit/:id     Partially update an expense
DELETE   /delete/:id   Delete an expense

The routes are protected using tokenVerify.

A simplified route structure:
expenseRouter.post(
  "/create",
  tokenVerify,
  ExpenseValidator,
  createExpenseController
);

expenseRouter.get(
  "/getAll",
  tokenVerify,
  getAllExpenseController
);

expenseRouter.get(
  "/get/:id",
  tokenVerify,
  getExpenseController
);

expenseRouter.patch(
  "/edit/:id",
  tokenVerify,
  UpdateExpenseValidator,
  updateExpenseController
);

expenseRouter.delete(
  "/delete/:id",
  tokenVerify,
  deleteExpenseController
);
Controller names above describe the route responsibilities. Keep the
exact names used in the source code when comparing this guide with the
project.

7. General request lifecycle
The same basic backend flow applies to the expense endpoints:
Postman / Frontend
       |
       v
Express expense router
       |
       v
tokenVerify
       |
       v
Expense validator (where applicable)
       |
       v
Expense controller
       |
       v
Mongoose query
       |
       v
MongoDB
       |
       v
Controller response
       |
       v
Client
Not every route needs a body validator. For example, a GET request
normally receives filter values through query parameters rather than a
JSON request body.
8. Create expense --- POST /create
What this operation does
It accepts expense information from the authenticated user, validates
it, associates it with that user and saves it in MongoDB.
Request example
{
  "title": "Dinner",
  "amountPaise": 45000,
  "category": "Food",
  "description": "Dinner with friends",
  "date": "2026-12-07"
}
Flow
POST /create
     |
     v
tokenVerify
     |
     v
ExpenseValidator
     |
     |-- Invalid input -> 400 response
     |
     v
createExpenseController
     |
     v
Add authenticated user's ID as userId
     |
     v
Create and save Expense document
     |
     v
Return created expense
Why take userId from req.user?
The client must not decide who owns an expense.

The backend should take the owner ID from the authenticated request:
userId: req.user._id
This prevents a client from attempting to create an expense under
another user's ID by manipulating the request body.
Validation rules implemented
- title is required and cannot exceed 100 characters.
- description is optional and cannot exceed 500 characters.
- category is required and cannot exceed 50 characters.
- amountPaise must be a positive integer and must be supplied as a
  JSON number.
- date, when supplied, must use a valid ISO date format.
- A missing or blank date is intended to default to the current date.
- An incorrectly formatted date should be rejected rather than
  silently changed to today's date.
Testing performed
The following cases were checked:

  Test                        Expected behaviour
  Blank title                 Rejected
Blank category              Rejected
Blank description           Allowed
Invalid date format         Rejected
Blank date                  Current date used
Blank amount                Rejected
Amount supplied as string   Rejected
Negative amount             Rejected
9. Fetch all expenses --- GET /getAll
What this operation does
Fetches expenses belonging to the currently authenticated user.

The ownership condition is important:
{
  userId: req.user._id
}
Without this condition, the endpoint could return expenses belonging to
other users.
Flow
GET /getAll
     |
     v
tokenVerify
     |
     v
getAllExpenseController
     |
     v
Build query using authenticated user ID
     |
     v
Query MongoDB
     |
     v
Return matching expenses
Filtering
The list endpoint was then extended to support query-based filtering.

The filtering dimensions discussed were:
- search
- category
- startDate
- endDate
Example:
GET /getAll?category=Food
Example with a date range:
GET /getAll?startDate=2026-12-01&endDate=2026-12-31
The idea is to build a MongoDB match/query condition from the filters
that the client actually provides, while retaining the authenticated
user's ownership condition.

Conceptually:
const matchStage = {
  userId: req.user._id
};

// Add category, search and date conditions
// only when the corresponding query parameter exists.
The filters should be combined, not treated as mutually exclusive. For
example, a request can filter by category and date range together.
10. Fetch one expense --- GET /get/:id
What this operation does
Fetches one expense using its MongoDB document ID.

Two checks matter:
1. Is the supplied ID a valid MongoDB ObjectId?
2. Does the expense belong to the authenticated user?
Example ownership-aware query:
{
  _id: id,
  userId: req.user._id
}
Why check both?
A valid ObjectId only proves that the ID has a valid format. It does not
prove that the logged-in user owns the document.

Expected responses:
- Invalid ID → 400 Bad Request
- No matching expense for that user → 404 Not Found
- Matching expense → 200 OK
11. Update expense --- PATCH /edit/:id
Why PATCH?
PATCH is used because the client may want to update only one or a few
fields instead of sending the complete expense again.

For example, the user may want to change only the title:
{
  "title": "Dinner with friends"
}
The other fields should remain unchanged.
Reusable validation rules
The create and update operations have similar field constraints, but
different required-field rules.

  Field           CREATE     PATCH
  title         Required   Optional
category      Required   Optional
amountPaise   Required   Optional
description   Optional   Optional
date          Optional   Optional

The validation rules can be shared through a reusable function that
accepts a required argument.

The important principle:
Reuse the field rules, but configure requiredness according to the
operation.

Update route
expenseRouter.patch(
  "/edit/:id",
  tokenVerify,
  UpdateExpenseValidator,
  updateExpenseController
);
Controller logic
The update controller follows these steps:
1. Read the expense ID from req.params.
2. Validate the MongoDB ObjectId.
3. Define an allowlist of editable fields.
4. Copy only allowed fields from req.body.
5. Reject a request containing no editable fields.
6. Convert the date string into a JavaScript Date when a date is
   supplied.
7. Find the expense using both _id and userId.
8. Update using $set.
9. Return the updated document.
Important code
const allowedFields = [
  "title",
  "amountPaise",
  "category",
  "description",
  "date"
];

const updates = {};

for (const field of allowedFields) {
  if (req.body[field] !== undefined) {
    updates[field] = req.body[field];
  }
}
Why use an allowlist?
Imagine the client sends:
{
  "title": "Updated title",
  "userId": "some-other-user-id",
  "isDeleted": true
}
The controller copies only the allowed fields. The client cannot update
protected fields simply by adding them to the request body.
Why $set?
{
  $set: updates
}
$set changes only the fields supplied in updates. Other fields
remain untouched.
Why new: true and runValidators: true?
{
  new: true,
  runValidators: true
}
- new: true returns the updated document.
- runValidators: true runs the applicable Mongoose schema validators
  during the update.
Why validate in both Express and Mongoose?
Express validation checks incoming request data and provides clear API
errors.

Mongoose validation adds another layer of protection at the
database-model level.

They serve complementary purposes.
PATCH test cases
  Request                     Expected result
  Update only title           Success
Update only amount          Success
Update multiple fields      Success
Empty body                  400
Negative amount             400
Empty title                 400
Invalid expense ID          400
Expense not owned by user   404
12. Delete expense --- DELETE /delete/:id
What this operation does
Deletes an expense only if it belongs to the authenticated user.

The same ownership principle applies:
{
  _id: id,
  userId: req.user._id
}
Flow
DELETE /delete/:id
       |
       v
tokenVerify
       |
       v
Validate ObjectId
       |
       v
Find expense by ID + userId
       |
       |-- Not found -> 404
       |
       v
Delete expense
       |
       v
Return success response
PART C --- AGGREGATION AND EXPENSE SUMMARY
13. Why aggregation was needed
The CRUD endpoints let the user manage individual expenses. However, a
dashboard also needs calculated information.

For example:
- How much did the user spend in a month?
- How many expenses were recorded in that month?
Instead of fetching every expense and calculating the totals in
JavaScript, MongoDB can calculate these values using an aggregation
pipeline.

This is where the MongoDB aggregation framework becomes useful.
14. Month and year query parameters
The summary needs to work for a requested month and year.

If the client does not provide them, use the current month and year.
Implementation
const currentDate = new Date();

let month = Number(req.query.month);
let year = Number(req.query.year);

if (!month) {
  month = currentDate.getMonth() + 1;
}

if (!year) {
  year = currentDate.getFullYear();
}
Why new Date() instead of Date.now()?
Date.now() returns a timestamp (a number).
Date.now(); // number
new Date() returns a Date object.
const currentDate = new Date();

currentDate.getMonth();
currentDate.getFullYear();
The getMonth() method returns a zero-based month:

  Month        JavaScript value
  January                     0
February                    1
March                       2
...                       ...
December                   11

That is why we add 1.
Validate the query parameters
Query parameters arrive as strings, so convert them to numbers and
validate them.
if (!Number.isInteger(month) || month < 1 || month > 12) {
  return res.status(400).json({
    success: false,
    message: "Invalid month"
  });
}

if (!Number.isInteger(year) || year < 2000 || year > 2100) {
  return res.status(400).json({
    success: false,
    message: "Invalid year"
  });
}
The year range above is an example policy; adjust it to the
application's actual requirements.
Example requests
/summary
Uses the current month and year.
/summary?month=5
Uses May of the current year.
/summary?year=2025
Uses the current month of 2025.
/summary?month=5&year=2025
Uses May 2025.
15. Understanding MongoDB aggregation
The aggregation pipeline processes documents through a sequence of
stages.

The pipeline we worked with uses two important stages:
Stage 1 --- $match
$match filters the documents before the calculation.

For a personal expense summary, the match condition needs to identify:
- The authenticated user's expenses.
- Expenses falling within the selected month and year.
The match object is stored in matchStage.

Conceptually:
{
  $match: matchStage
}
Think of $match as similar to the filtering condition in a normal
database query.
Stage 2 --- $group
$group combines matching documents and calculates summary values.
{
  $group: {
    _id: null,
    totalAmount: {
      $sum: "$amountPaise"
    },
    totalExpenses: {
      $sum: 1
    }
  }
}
Understand each part:

  Expression               Meaning
  _id: null              Put all matching documents into one group
$sum: "$amountPaise"   Add all expense amounts
$sum: 1                Count each matching document
Example
Suppose the matched expenses are:

  Expense      Amount (paise)
  Food                 10,000
Travel               20,000
Shopping             30,000

The aggregation calculates:
totalAmount   = 10,000 + 20,000 + 30,000
              = 60,000 paise

totalExpenses = 1 + 1 + 1
              = 3
The result document:
{
  "_id": null,
  "totalAmount": 60000,
  "totalExpenses": 3
}
16. Why does aggregate() return an array?
This was an important concept we discussed.

The aggregation query:
const summary = await expenseModel.aggregate([
  {
    $match: matchStage
  },
  {
    $group: {
      _id: null,
      totalAmount: {
        $sum: "$amountPaise"
      },
      totalExpenses: {
        $sum: 1
      }
    }
  }
]);
returns an array:
[
  {
    _id: null,
    totalAmount: 60000,
    totalExpenses: 3
  }
]
Even though _id: null creates one group, MongoDB still returns the
aggregation result as an array of documents.
Why use [summary]?
We used array destructuring:
const [summary] = await expenseModel.aggregate([
  {
    $match: matchStage
  },
  {
    $group: {
      _id: null,
      totalAmount: {
        $sum: "$amountPaise"
      },
      totalExpenses: {
        $sum: 1
      }
    }
  }
]);
This is equivalent to:
const result = await expenseModel.aggregate([...]);

const summary = result[0];
It extracts the first document from the returned array.
What if there are no matching expenses?
If $match returns no documents, $group has nothing to process.

The aggregation result is:
[]
Therefore, destructuring gives:
summary === undefined
Handle that case with a default object:
const result = summary || {
  totalAmount: 0,
  totalExpenses: 0
};
This gives the frontend a predictable response even when the user has
not recorded any expenses in the selected period.
PART D --- COMPLETE BACKEND FLOW
17. How everything connects
This is the overall flow from authentication to the expense summary:
                    CLIENT
                      |
                      v
              Register / Login
                      |
                      v
              Authentication API
                      |
                      v
               Password hashing
                / password check
                      |
                      v
                 JWT issued
                      |
                      v
             Authenticated request
                      |
                      v
                tokenVerify
                      |
                      v
             Identify logged-in user
                      |
          +-----------+-----------+
          |                       |
          v                       v
     Expense CRUD             Summary API
          |                       |
          v                       v
   Validate request          Read month/year
          |                       |
          v                       v
   Expense controller          $match
          |                       |
          v                       v
   Ownership check              $group
          |                       |
          v                       v
       MongoDB                Summary result
          |                       |
          +-----------+-----------+
                      |
                      v
                JSON response
                      |
                      v
                   CLIENT
18. Important concepts learned in this development phase
  Concept               Why it matters
  Password hashing      Never store plain-text passwords
JWT                   Represents authenticated identity
Middleware            Reuses authentication logic
Authentication        Identifies the user
Authorization         Checks access to a resource
req.params          Reads route parameters such as expense ID
req.query           Reads filters such as month and year
req.body            Reads submitted expense data
ObjectId validation   Rejects malformed MongoDB IDs
Field allowlisting    Prevents unwanted fields from being updated
PATCH                 Supports partial updates
$set                Changes only specified fields
runValidators       Runs Mongoose validators on updates
$match              Filters documents in aggregation
$group              Groups documents and calculates totals
$sum                Adds values or counts documents
Array destructuring   Extracts a result from an array
PART E --- DEVELOPMENT CHECKLIST
19. What was implemented and tested
- [x] Authentication foundation and protected-route flow
- [x] Personal expense model
- [x] Create expense endpoint
- [x] Create expense request validation
- [x] Fetch all expenses
- [x] Fetch a single expense
- [x] Update expense using PATCH
- [x] Update validation for partial updates
- [x] Delete expense
- [x] User-specific expense ownership checks
- [x] CRUD and validation testing
- [x] Expense filtering by search/category/date range was developed
- [x] Month/year default handling for summary
- [x] Aggregation using $match and $group
- [x] Summary calculation for total amount and expense count
- [x] Understanding aggregation array results and empty results
20. How to study this guide while working on the project
For every endpoint, follow this sequence:
1. Route: Which HTTP method and URL are being called?
2. Middleware: What happens before the controller?
3. Input: Does the data come from params, query, or body?
4. Validation: What makes the request valid or invalid?
5. Controller: What is the actual business logic?
6. Database: Which Mongoose method or aggregation stage is used?
7. Ownership: How is the logged-in user's data protected?
8. Response: What does the client receive?
Do not just memorize the code. Try to explain why every step exists.

For example, when you see:
{
  _id: id,
  userId: req.user._id
}
You should be able to explain:
- _id identifies the requested expense.
- userId identifies its owner.
- Both conditions together ensure that the logged-in user can access
  only their own expense.
That is the difference between remembering an implementation and
understanding the backend flow.
End of this development phase: Authentication → Personal Expense
Model → Expense CRUD → Validation → Filtering → Monthly/Yearly
Aggregation Summary.





//////////////////////////////////////
Frontend



# Understand the service layer
Function	Backend endpoint	Purpose
registerUser()	POST /auth/register	Create account
loginUser()	POST /auth/login	Authenticate user
verifyOTP()	POST /auth/verifyOTP	Verify email
getCurrentUser()	GET /auth/getMe	Fetch user details
refreshAccessToken()	GET /auth/rotate	Generate new access token
logoutUser()	POST /auth/logout	Revoke session

# FOLDER structuer
src/
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   │       └── auth.service.js
│   │
│   └── expense/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── services/
│
├── services/
│   └── api.js
│
└── shared/
    └── style/ 

//////////////////////////////////////
# C  O  N  T  E  X  T

# auth data flow
AuthContext.jsx

Owns authentication state

AuthProvider

Shares authentication state

useAuth.js

Provides convenient access

React components

Consume authentication data

//////////
# -What is hydration in your application?
Hydration means restoring the user's authentication state when they:
- Reload the page.
- Reopen the application.
- Navigate directly to a protected URL.
Expected flow
Application starts

isLoading = true

Call /auth/rotate

Browser sends the HTTP-only refresh cookie

Receive new access token

Call /auth/getMe

Set user and accessToken
Authenticated · isLoading = false


# The registration flow will be:
User submits registration form

registerHandler(data)

registerService(data)

Backend creates user and sends OTP
Registration successful
Navigate to OTP verification page

# Next: verifyOTPHandler()
The flow will be:
Registration
    ↓
OTP sent to email
    ↓
User enters OTP
    ↓
verifyOTPHandler()
    ↓
Backend verifies OTP
    ↓
Navigate to Login
Notice that we don't set isAuthenticated to true here. Your OTP controller verifies the email; login is a separate operation.

# Understand the logout flow
User clicks Logout

logoutHandler()

logoutUserService(accessToken)

Backend validates access token and refresh cookie

MongoDB session marked revoked

Backend clears refresh cookie

React clears user and access token
Logged out


# we have completed context

# Protected Routes.
import React from 'react'
import { useAuth } from '../feature/Auth/hooks/useAuth';

import { Navigate, Outlet } from 'react-router-dom';

const Protected = () => {
    const {isAuthenticated , isLoading} = useAuth()
     if(isLoading){
    return <div>Loading..</div>
   }
   if(!isAuthenticated){
    return <Navigate to="/login" replace/>
   }
  return (
    <Outlet/>
  )
}

export default Protected

 # and appRouter

User visits "/dashboard"
         │
         ▼
 ┌───────────────────┐
 │  <ProtectedRoute> │
 └─────────┬─────────┘
           │
           ├───► 1. isLoading === true?  ──► Show Loading Spinner / Screen
           │
           ├───► 2. isAuthenticated?
           │           │
           │           ├── NO  ──► Redirect to "/login" (<Navigate />)
           │           │
           │           └── YES ──► Render <Outlet />
           │                            │
           ▼                            ▼
  [Routing Hierarchy]          [Matched Child Route]
  ProtectedRoute               ├── "/dashboard" ──► <Dashboard /> (Rendered)
   ├── /dashboard              ├── "/profile"   ──► <Profile />
   ├── /profile                └── "/settings"  ──► <Settings />
   └── /settings

   # what is the use of APPLAYOUT 
   app layout is used for mainly  
   - when your multiple page have same layout like your dashboard will have nav and footer your home will have 

   AppLayout
│
├── Navbar
│    └── Menu button
│
├── NavbarOverlay
│    └── Navigation links
│
└── Outlet
     ├── Dashboard
     ├── Expenses
     └── Profile

# next 
Frontend development roadmap
Next: Login

1. Login page
   Next
   Connect loginHandler to the form.
2. Registration page
   
   Connect registerHandler.
3. OTP verification page
   
   Connect verifyOTPHandler.
4. Profile page
   
   Display authenticated user information.
5. Logout testing
   
   Test the complete authentication lifecycle.
6. Dashboard
   
   Start building the expense tracker interface.

   # login
   How the flow works
LoginForm


loginHandler(formData)


loginService → Backend


Successful login → Dashboard


# Now test the complete authentication flow
Follow this sequence:
1. Open /register
   
   Register using a new email address.
2. Check your email
   
   Confirm that your backend sends the OTP.
3. Open /verify-otp
   
   Enter the six-digit OTP.
4. Verify the account
   
   You should be redirected to /login.
5. Log in
   
   Use the registered credentials.
6. Check the dashboard
   
   Confirm that the protected route works.


   # ///////////////////////////////////////////
   
Expense Tracker — Development Progress Log
Project development history · November 19 – December 19, 2026

This is a chronological record of what we've built, the technical decisions we made, the bugs we encountered, how we fixed them, and what we learned along the way.

Phase 1 — Project planning and backend foundation
Completed November 19–20, 2026

1. Project planning

Defined the Expense Tracker as a MERN-based personal finance application.

Planned features: authentication, expense management, categories, dashboard summaries, transaction history, search and filtering.

Discussed SRS, README and project documentation.

Established the architecture: React → Express → MongoDB.

2. Database and expense model

Created the Mongoose Expense model.

Implemented fields:

userId

title

amountPaise

category

description

date

Used integer paise instead of floating-point rupees to avoid monetary precision problems.

Added validation and indexing for user-specific expense queries.

3. Expense CRUD APIs

Implemented:

Create expense

Get all expenses

Get single expense

Update expense

Delete expense

Added Express validators and authentication middleware.

Implemented user-specific authorization.

Problems encountered and lessons:

req.user was missing because authentication middleware was not correctly attached before the controller.

Learned middleware execution order and how JWT authentication populates req.user.

Corrected category spelling, date handling and HTTP response status codes.

Phase 2 — Expense filtering and analytics
Completed November–December 2026

4. Expense filtering

Implemented category filtering.

Added date-range filtering.

Added title/search filtering.

Discussed case sensitivity in category names.

Worked with MongoDB operators such as $gte and $lt.

5. MongoDB aggregation

Implemented expense aggregation using:

$match

$group

$sum

Calculated total expenses and total amount.

Understood why MongoDB aggregation returns an array rather than a single object.

6. Monthly analytics

Implemented current-month and specific-month summaries.

Added category-wise expense totals.

Added invalid month/year validation.

Handled months with no expenses.

Implemented IST-aware date boundaries.

Completed Backend expense functionality was tested successfully by December 8.

Phase 3 — Authentication backend
Completed November–December 2026

7. Registration and email verification

Implemented user registration.

Added duplicate username/email checking.

Implemented OTP generation.

Hashed OTP using bcrypt.

Stored OTP in MongoDB.

Sent OTP through Nodemailer.

Implemented OTP expiration and email verification.

8. Login and JWT authentication

Implemented login with password comparison using bcrypt.

Generated access and refresh tokens.

Prevented unverified users from logging in.

Implemented tokenVerify middleware.

Learned the difference between authentication and authorization.

9. Refresh-token session management

Created a Session model.

Stored hashed refresh tokens.

Stored user, IP address and user-agent information.

Implemented refresh-token rotation.

Used HTTP-only cookies for refresh tokens.

Implemented logout and session revocation.

Important concepts learned:

Access token vs refresh token.

JWT verification.

HTTP-only cookies.

Bearer authentication.

Password hashing vs token hashing.

Session revocation.

OTP expiration.

Phase 4 — Frontend foundation
Completed December 2026

10. Frontend project setup

Started the frontend from scratch using:

React + Vite

React Router DOM

Axios

Context API

SCSS

Lucide React

Established a modular architecture:

src/
├── app/
│   ├── routes/
│   ├── layout/
│   └── Protected.jsx
├── feature/
│   ├── Auth/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── pages/
│   └── Expenses/
├── shared/
│   └── styles/
├── App.jsx
└── main.jsx
11. Application layout and navigation

Implemented AppLayout.

Created Navbar.

Created sliding navigation overlay.

Added navigation links.

Integrated logout with AuthContext.

Implemented protected routes using React Router's Outlet.

What we learned:

Component composition.

Nested routing.

Context API.

Custom hooks.

Separation of UI, services and authentication logic.

Conditional rendering based on authentication state.

Phase 5 — Authentication frontend
Completed December 16–19, 2026

12. AuthContext integration

Implemented:

loginHandler

registerHandler

verifyOTPHandler

logoutHandler

restoreSession

Managed shared states:

user

accessToken

isAuthenticated

isSubmitting

isLoading

isError

13. Login UI

Created Login page.

Created LoginForm component.

Integrated login API.

Added controlled inputs.

Added loading and error states.

Implemented navigation to Dashboard after successful login.

14. Registration UI

Created Register page.

Created RegisterForm component.

Added username, email and password fields.

Connected registration API.

Implemented navigation to OTP verification with React Router state.

15. OTP verification UI

Created six separate OTP input boxes.

Implemented automatic focus movement.

Added Backspace and arrow-key navigation.

Added paste support.

Connected verifyOTPHandler.

Redirected verified users to Login.

16. Styling

Created separate SCSS files for Login, Register and VerifyOTP.

Maintained consistent typography, spacing, colors and layout.

Created responsive layouts.

Reused the animation and background components on Login and Register.

Phase 6 — Integration bugs and debugging
This phase was particularly useful because we encountered actual frontend-backend integration problems.

Problem

Root cause

Resolution

/auth/rotate returned 404

Frontend URL didn't match backend mount path

Corrected API prefix to /api/auth

/rotate returned 500

Missing refresh-token cookie was not being handled as an unauthenticated state

Investigated cookie handling and error responses

Error appeared on Register page

restoreSession() put session errors into shared isError

Separated session restoration errors from form errors

/getMe returned Access token required

Authorization header wasn't reaching middleware

Inspected Network request headers

Authorization header missing

Used header instead of Axios's headers

Corrected the property name

Session restoration failed

getMe received no Bearer token

Fixed getUserService()

The most important debugging lesson:

We learned to inspect the actual HTTP request in Chrome DevTools rather than repeatedly changing backend code.

For example, this:

header: {
    Authorization: `Bearer ${token}`
}

was incorrect.

The correct Axios configuration is:

headers: {
    Authorization: `Bearer ${token}`
}

A small naming mistake prevented the entire session restoration process from working.

Phase 7 — Current authentication status
Working December 19, 2026

Authentication checklist
User registration

OTP generation and email delivery

OTP verification

Login

Access-token generation

Refresh-token rotation

Session restoration after browser refresh

Logout and session revocation

Authentication integration

Functionally working
One test remains to be explicitly confirmed: manually visiting /dashboard after logout and verifying that Protected redirects to Login.

Technical concepts learned throughout the project
Area

Concepts

Backend

Express middleware, controllers, services, REST APIs

Database

Mongoose schemas, indexing, aggregation pipelines

Authentication

JWT, bcrypt, refresh rotation, sessions, OTP

Security

HTTP-only cookies, Bearer tokens, authorization

Frontend

React state, props, Context API, custom hooks

Routing

Nested routes, protected routes, navigation state

API integration

Axios, headers, cookies, request/response handling

Styling

SCSS, responsive layouts, component-specific classes

Debugging

Network tab, HTTP status codes, request headers, stack traces

Where we stand now
Backend + Authentication frontend
Expense backend

Completed
Authentication backend

Completed
Authentication frontend

Working
Expense frontend

Pending
Dashboard analytics UI

Pending
Final testing and deployment

Pending
Next development milestone
Phase 8 — Expense Dashboard and Frontend Integration

Our next development work will be:

Dashboard layout and summary cards.

Fetching monthly expense summaries.

Displaying total expenses and category breakdowns.

Expense listing and filtering.

Create, edit and delete expense UI.

Analytics and charts.

Responsive design and final integration testing.