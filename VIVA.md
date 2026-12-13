# NOIR · Evaluation and rehearsal guide

The department requires significant personal contribution. Submitting directly generated work without it can receive zero. Attendance, regular team GitHub updates and individual explanations are assessed separately. Keep real authorship and dates, identify AI assistance and follow your department's disclosure rules.

| Marks | Evidence to show | Where to look |
|---|---|---|
| 2 · Understanding | Explain the buyer's problem, goals and technology choices | Presentation slides 1–3 |
| 2 · Clarity and demonstration | Follow a single buyer from budget to saved drive | Walkthrough below |
| 1 · Engagement | Ask the audience to predict the winner and invite one question | Race and final slide |
| 8 · UI, CSS and ES6+ | Resize to phone width, show semantic elements, Grid, Flexbox, module imports, destructuring, spread and async functions | src/styles.css, src/pages/Home.jsx, src/components/Booking.jsx, src/useResource.js |
| 10 · React | Show nested routes and a dynamic id, shared Redux actions, a controlled form, props and hook examples | src/App.jsx, src/features/showroomSlice.js, src/pages/Vehicle.jsx, src/components/Common.jsx |
| 5 · REST | Show GET /api/cars, GET /api/cars?q=unknown and Journal recovery. Run the mocked tests to show success, loading, empty and error handling | server.cjs, src/useResource.js, src/pages/Journal.jsx |
| 7 · Tests, quality, GitHub and deployment | Run npm test and npm run build. Show lazy chunks, your actual GitHub timeline, CI result and live URL | tests/showroom.test.jsx, .github/workflows/check.yml, render.yaml |
| 5 · Individual viva | Explain a change you authored, why you chose it and a bug you diagnosed | Your own diff, test and review history |

## Three-minute walkthrough

1. **0:00–0:25** Ask which car fits a $500,000 budget and reaches 100 km/h quickest. Show the homepage and the Collection budget slider.
2. **0:25–1:00** Add the Vantage and Continental GT to Compare. Ask for a prediction. Run the sprint. The sample times are 3.5 s and 3.2 s. Explain why raw horsepower alone does not decide this simulation.
3. **1:00–1:40** Open either model, select forged wheels and save. Change the deposit and explain the monthly payment. Submit an empty booking, then enter fictitious data and a future slot. Reload My garage.
4. **1:40–2:15** Show the Network tab and JSON catalogue. Trace one car from fetch through the outlet to a card. Show a narrow viewport and the menu.
5. **2:15–3:00** Run the tests. Show a real team change and its GitHub history, then the deployed route. Each person should explain the part they actually built.

## Questions to practise

- **Why use Redux?** A card updates favourites, the header displays the count and the garage reads it on another route. Redux gives these views a shared source of truth. A single input stays in useState.
- **How does a deep link work?** Node sends the app shell for an extensionless path. React Router renders Layout and its child through Outlet. useParams reads the vehicle id. An unknown id renders a recovery link.
- **Why separate catalogue data from persistence?** The earlier prototype rehydrated cars as undefined. The new store retains user choices by id. Fresh catalogue data comes from the API.
- **Why put hooks before conditional returns?** React associates hook state with call order. Moving routing into child components keeps each component's hook order stable.
- **Where are all five hooks?** useState controls fields. useEffect synchronises requests and cancels them. useRef points to the search dialog. useMemo caches filtering and sorting in Collection. useCallback stabilises the retry function in useResource.
- **What if fetch returns HTTP 500?** Fetch can resolve on an HTTP error. The hook checks res.ok, validates the response array, and exposes retry. Cleanup aborts old requests.
- **How does the EMI work?** Principal equals price less deposit. For monthly rate r and n payments, payment is P × r / (1 − (1 + r)^−n). A zero rate uses P / n. This is a simplified estimate.
- **Which tests matter most?** Demonstrate the booking test that simulates typing and submission, then the mock that returns empty headlines followed by a successful retry. Explain what a mock cannot prove about the live provider.
- **What is left for production?** Real authentication, server-side validation, transaction-safe booking availability, verified model data and live service checks.

## Team work to complete personally

Choose a meaningful improvement per member, design it, implement it, test it and record the actual commit and reasoning. Examples include an accessible saved comparison URL with invalid-id tests, a date availability API that rejects conflicting reservations, or sorting by estimated monthly payment with boundary tests. Be ready to change a requirement live. Rehearse explaining the trade-offs in your own words.

| Member | Personal change | Test and observed result | Commit or PR | Trade-off |
|---|---|---|---|---|
| | | | | |
