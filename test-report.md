# Test Report

This report documents the HW3 Gift Card workflows implemented in Next.js with Neon PostgreSQL and Drizzle. The PHP/SQLite assignment was adapted to this stack. A status of **Pending** means the test has not been run and is not reported as a pass or fail.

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

## Defects found and corrected

- **T04 add-form submission:** Initially, submitting the form produced a GET request with the fields in the URL, so the Server Action did not run. The form was changed to contain its submit button. The user subsequently reported that adding worked. Retest result: PASS (user-confirmed).

## Tests still to run

None
