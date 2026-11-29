# Test Report

This report documents the HW3 and HW4 workflows implemented in Next.js with Neon PostgreSQL, Drizzle, and Better Auth. The PHP/SQLite assignment was adapted to this stack. HW4 test outcomes below are reported by the user and were not independently rerun while updating this report. A status of **Pending** means the test has not been run and is not reported as a pass or fail.

## T01 — Validation test harness

- **Test steps and input:** Run `npm run test:validation`. The harness checks valid data and invalid name, card type, card value, and points cases.
- **Expected result:** Each case prints PASS or FAIL; the valid card passes and invalid values fail validation. No database records are changed.
- **Actual result:** Terminal output reported 8/8 tests passed.
- **Status:** PASS

## T02 — View Gift Card List

- **Test steps and input:** Sign in and open `/card-list`.
- **Expected result:** Gift Cards appear with an image, name, and points; selecting a card opens its details.
- **Actual result:** User verified that the Gift Card list displays.
- **Status:** PASS (user-verified)

## T03 — View Gift Card Details

- **Test steps and input:** From `/card-list`, open a Gift Card.
- **Expected result:** The selected card's image, name, type, value, and points appear; the page offers update, delete, and return-to-list actions.
- **Actual result:** User verified that a selected Gift Card's details page displays.
- **Status:** PASS (user-verified)

## T04 — Add Gift Card

- **Test steps and input:** Submit Card Name `Testin`, Card Type `Electronic`, Card Value `15`, and Points Required `1500`.
- **Expected result:** The record is inserted and the app redirects to `/card-list`, where the new card appears.
- **Actual result:** The user reported that adding works after the form was changed to submit through the Server Action. The flow was not independently rechecked while preparing this report.
- **Status:** PASS (user-verified)

## T05 — Update Gift Card

- **Test steps and input:** Open a card's update page, change one or more fields, and submit Save Changes.
- **Expected result:** The record is updated and the app displays the updated card details.
- **Actual result:** User verified the Gift Card update page and workflow.
- **Status:** PASS (user-verified)

## T06 — Delete Gift Card

- **Test steps and input:** Open a card's details, open the delete menu, check the confirmation box, and submit Confirm Delete.
- **Expected result:** The selected record is deleted and the app redirects to `/card-list`; the card is no longer listed.
- **Actual result:** User verified the Gift Card delete page and workflow.
- **Status:** PASS (user-verified)

## T07 — Invalid or altered input handling

- **Test steps and input:** The validation harness submits a blank name, unsupported type, zero and negative values, and zero, negative, and fractional points to the shared validator.
- **Expected result:** Invalid inputs are rejected and the Server Actions do not insert or update a record.
- **Actual result:** The validation harness reported all invalid-data cases as PASS. An end-to-end invalid form submission was not run as part of this report.
- **Status:** PASS (validator)

## T08 — Invalid Gift Card identifier handling

- **Test steps and input:** Open details or update routes with a non-integer, zero, negative, or nonexistent card ID; submit an invalid ID to an action.
- **Expected result:** Invalid or nonexistent IDs are handled safely, no other record is changed, and the user is shown a not-found page or redirected safely.
- **Actual result:** User verified that putting invalid identifiers in the form does not allow for form submittion.
- **Status:** PASS (validator)

## T09 — Admin login

- **Test steps and input:** Open `/` and sign in with username `bsmith` and password `TestPassword123!`.
- **Expected result:** Better Auth authenticates the Admin and the app redirects to `/admin`.
- **Actual result:** User reported that the Admin login succeeded and opened the Admin area.
- **Status:** PASS (user-reported)

## T10 — Customer login

- **Test steps and input:** Open `/` and sign in with username `pjones` and password `TestPassword123!`.
- **Expected result:** Better Auth authenticates the Customer and the app redirects to `/card-list`.
- **Actual result:** User reported that the Customer login succeeded and opened the Gift Card list.
- **Status:** PASS (user-reported)

## T11 — Invalid login

- **Test steps and input:** On `/`, submit an unknown username with any password, then submit a valid username with an incorrect password.
- **Expected result:** Both attempts fail with a general login error and do not create an authenticated session.
- **Actual result:** User reported that invalid credentials were rejected safely.
- **Status:** PASS (user-reported)

## T12 — Unauthenticated page access

- **Test steps and input:** Sign out, then directly open `/card-list` and `/customer-profile`.
- **Expected result:** Each protected route redirects to `/`, where the login form is displayed; protected content is not shown.
- **Actual result:** User reported that unauthenticated access was redirected to the login page.
- **Status:** PASS (user-reported)

## T13 — Customer attempts Admin page access

- **Test steps and input:** Sign in as `pjones`, then manually open `/admin` and `/customer-add`.
- **Expected result:** The Customer is denied access and redirected to `/card-list`; no Admin page or action is available.
- **Actual result:** User reported that the Customer was denied access to Admin-only pages.
- **Status:** PASS (user-reported)

## T14 — Add Customer

- **Test steps and input:** Sign in as `bsmith`; submit a new customer's name, unique username and email, temporary password, account type, and starting points at `/customer-add`.
- **Expected result:** A Customer user and rewards account are created. The password is stored as a Better Auth hash, not as submitted plain text, and the starting points are saved.
- **Actual result:** User reported that the customer was created and the password was hashed.
- **Status:** PASS (user-reported)

## T15 — Successful redemption

- **Test steps and input:** Sign in as a Customer with enough points, choose a Gift Card, and confirm redemption from its details page.
- **Expected result:** The app creates a `redemption` row, deducts exactly the card's required points from that Customer's `rewards_account`, and displays a receipt with the Gift Card and updated balance.
- **Actual result:** User reported that redemption succeeded, the points decreased by the required amount, and the receipt displayed.
- **Status:** PASS (user-reported)

## T16 — Insufficient point redemption

- **Test steps and input:** Sign in as a Customer whose balance is lower than the selected Gift Card's required points and submit the redemption.
- **Expected result:** The app displays an insufficient-points message. No `redemption` row is created and the account balance remains unchanged.
- **Actual result:** User reported that the redemption was rejected and neither a redemption record nor a points deduction occurred.
- **Status:** PASS (user-reported)

## Defects found and corrected

- **T04 add-form submission:** Initially, submitting the form produced a GET request with the fields in the URL, so the Server Action did not run. The form was changed to contain its submit button. The user subsequently reported that adding worked. Retest result: PASS (user-confirmed).

## Tests still to run

None
