// Editorial supplements for the original listings. Staff-written articles take priority.
export const guides = new Map<string, string>([
  ["545df25c-316e-4ed0-b02a-0bc0acc6b744", `A student enters 0.5 as the answer to a fractions question. The platform expects 1/2 and marks the response wrong. The page loaded, the button worked and the score changed. What would you put in the bug report?

That small example captures the appeal of testing a learning product. You get to use your subject knowledge alongside browser tools and careful observation. At Fermi AI, the features named in this opening include Homework Assist and Personalized Practice. Think about what a student learns from the feedback in each of those settings.

## What makes a useful answer?

A homework hint can be mathematically correct and still give away the entire solution. A practice exercise can display the right explanation while recording a wrong score. Separate those outcomes when you evaluate the experience. Start with the learning goal, then follow the result through the rest of the product.

### Try a short maths exercise

Write a question asking for half of one whole. Decide whether it tests numerical equivalence or the ability to write a fraction in simplest form. In the first case, 0.5 should count. In the second, a useful response might acknowledge the value and ask for a different format.

- Submit 1/2, 2/4 and 0.5 separately. Save the exact wording of each response.
- Try 1/3 and check whether the hint helps you see why the answer differs.
- Refresh the session and compare the score with the feedback you saw.

## How to investigate inconsistent feedback

When a generated hint changes between attempts, compare the reasoning. Two explanations can use different words and reach the same sound conclusion. Look for a specific issue such as a changed denominator, a missing unit or a step that contradicts the question.

Keep the input fixed for a few attempts and record how often the issue appears. Then change just one thing, such as the spacing around the fraction bar. A small comparison like this gives a developer somewhere to start.

### Write a report a teammate can reproduce

Use a title such as **Equivalent decimal rejected on a numerical practice question**. Include the exercise prompt, expected scoring rule, observed score and browser version. If the scoring rule is unclear, flag that as a question for the product team. Use fictional student data in any screenshots.

## Turning coursework into a QA portfolio

Pick one topic you know well and prepare a one-page test report using a demo or a project you own. Include a case that passed, a case that failed and one where you needed clarification. Explain which issue you would fix first and how it might affect the next lesson.

Before committing to a two-month internship, map your exam dates against the proposed start date. Ask how often you would need to be in Bangalore and how interns share observations with engineers and educators.`],
  ["431cf0f5-7d97-49d2-846e-3df84d5f7c77", `Suppose a bank attracts twice as many applicants after simplifying its sign-up form. Has the change worked? A strategy team would need to know how many people completed verification, opened an account and continued using it.

This is a useful way to approach the financial services work described in the EY-Parthenon listing. It connects a business decision to the work needed to carry it out. You can practise both sides with a spreadsheet and a short presentation.

## From a business question to a recommendation

Start by defining the outcome. A marketing team might measure completed forms, while an operations team tracks the time needed to review each file. A recommendation that looks excellent on one measure can create a queue elsewhere.

### Work through a sample case

Imagine two months of fictional data. In April, 1,000 people started an application and 600 opened accounts. In May, 2,000 started and 800 opened accounts. The bank gained 200 more accounts, yet the completion rate fell from 60% to 40%.

Both figures matter. Before recommending another campaign, check whether the May group had enough time to finish verification. Comparing a full month of April activity with a week of May activity could distort the result.

- Calculate conversion at each stage using the same observation window.
- Separate mobile and branch applications to see whether the mix changed.
- Estimate the number of additional reviews a team could handle per day.

## What execution adds to the analysis

If documents are frequently returned for correction, propose a small trial of clearer upload instructions. Name the person responsible for monitoring returns, choose a review date and decide what would justify expanding the trial. Include a measure of review quality so that speed alone cannot decide the outcome.

### Present the decision in one slide

Give the slide a headline that states the finding. Put the account totals and completion rates side by side. Under the chart, identify the missing information that could change your conclusion. Practise explaining it to someone who has never seen the spreadsheet.

## Choosing evidence from your degree

An accountancy project can show how you reconciled inconsistent figures. A STEM project can demonstrate how you tested an assumption. In either case, describe the decision your analysis supported and the part you personally completed.

The listing names Singapore and a July to December 2026 placement. Check the dates and current intake directly with EY before preparing documents. If you study outside Singapore, confirm work authorisation and university placement requirements early.`],
  ["16e5ba24-326d-49fa-8538-0790b80c06eb", `Consider a dashboard where a user approves a request, sees a timeout and clicks again. The database now contains two approvals. Which part of the application would you change first?

For a full stack developer with several years of experience, this question opens up a useful discussion about ownership. It connects the responsive interface in the Deloitte listing with API behaviour, persistent data and the decisions a team makes before release.

## Following one action through the stack

Start at the screen. A pending state tells the user that the first request is still in progress. Disabling the button helps with a double click, but a browser can lose the response after the server has saved the approval. The user may also reopen the same record in another tab.

### Design for an uncertain result

Decide what a repeat request means. If only one approval is valid for a given step, enforce that rule where the record is stored. Return the current state on a retry and give the interface a way to reconcile an uncertain response.

- Draw the sequence from the first click to the database write.
- Mark the point where a lost response leaves the user unsure.
- Show what the next page load displays and how a support engineer would trace it.

## Showing depth in your preferred framework

Choose a feature you have delivered in React, Angular or Vue. Explain which state belonged to the page and which had to remain consistent across sessions. Walk through keyboard interaction, narrow screens and the error message a user sees if their permissions change.

For the backend, describe a contract you maintained in a stack you know well. Bring one concrete example of a change that older clients still needed to understand. Explain how you tested the transition and what you watched after release.

### Make a code review decision visible

An effective review story includes a competing proposal. Perhaps the team considered retrying every failed request automatically. Explain why the operation mattered, how you demonstrated the risk and which tests made the final decision easier to maintain.

## Preparing an experienced developer résumé

Use the advertised three to five years as a prompt to organise your project history. Choose one release where you influenced the design and another where you diagnosed a production issue. For each, state your scope, the constraint and the evidence that the change helped.

Ask how the Bengaluru team divides hands-on development, mentoring and delivery planning. The Assistant Manager title alone does not establish how much time you would spend on each activity.`],
  ["9dff5a66-0759-4687-aff2-3e99e8a1308f", `A warehouse receives eight units against a purchase order for ten. The supplier sends an invoice for all ten. What should the finance team see when it opens the invoice?

Questions like this make ERP consulting tangible. A single purchase can involve a buyer, a warehouse employee and an accounts payable specialist. Each person sees a different part of the same transaction. The junior consultant’s challenge is to capture how those records fit together.

## How to map a business process

For a practice exercise, draw three columns for purchasing, receiving and finance. Put each action under the person who carries it out. Label the record that moves to the next person and mark where a decision is needed.

### Trace a partial delivery

Begin with the order for ten units. Record a receipt for eight and leave two outstanding. Compare the order, receipt and invoice. This comparison is commonly called a three-way match. The next action depends on the organisation’s policy.

- Ask whether the supplier plans a second shipment.
- Find out who can approve a quantity difference and within what limits.
- Record how finance learns that the remaining units have arrived.

## Translating a conversation into a test

Suppose your fictional client wants every quantity mismatch reviewed before payment. Write an acceptance criterion in plain English. Given eight units received and ten invoiced, the invoice should enter a review queue and show a difference of two units.

Run the scenario again after recording the second receipt. Does someone need to release the invoice manually? Ask that question before deciding how the software should behave. Keep open decisions in a separate column so a reviewer can resolve them quickly.

### Build a small demonstration

Use a workbook with tabs for orders, receipts and invoices. Link the records by order number. Try two receipts against one order and check that your formulas include both. Add a short explanation of the assumptions you made.

## Connecting your studies to consulting

An economics project might show the cost of delayed payments. An engineering management project might show where handoffs slow a process. Discuss the effect on both the people doing the work and the records used for reporting.

This opening is listed in Rome. Confirm the working language, contract type and placement terms with EY. If you find the vacancy through its careers search, compare the reference number and city before sending your application.`],
  ["5743a684-e1b1-4646-bca9-27a933847174", `A device completes a hundred startup tests on a bench. On the next run it reports that it is ready, yet the first sensor reading is missing. Would the current test catch that failure?

The HCLTech opening combines embedded testing with Python automation and test case review. A strong example for this kind of role shows how you decide what counts as a pass and how another engineer can investigate an intermittent result.

## Turning a requirement into a measurable test

Take a fictional requirement that a device must deliver its first valid reading within two seconds of power-on. Define the start event, the observation point and the rules for a valid reading. A message saying the software has started may arrive well before the sensor produces usable data.

### Pick the boundary cases

Run a normal startup, a delayed response and a missing response. Decide how to classify a reading that arrives exactly at the limit. Check whether the clock used by the test harness has enough precision to support that decision.

- Record the board revision, firmware build and configuration with each run.
- Keep the raw timestamps alongside the calculated duration.
- Distinguish a device failure from a disconnected test fixture.

## Investigating a failure that disappears on retry

Preserve the first failed run before resetting the bench. Compare the event order against a passing run on the same setup. Look for differences in initial state, reset timing and peripheral availability. A retry that passes is useful evidence about frequency, but the original failure still needs an explanation.

### Where Python can help

Use a small offline exercise to demonstrate your approach. Prepare sample logs with a valid sequence, a missing event and two consecutive resets. Write a parser that reports the first valid reading for each boot. Check that an event from an earlier boot cannot satisfy the next test.

## What to bring to a senior test review

Choose a real example you can discuss without sharing confidential data. Explain which requirement was ambiguous, who clarified it and how the revised test changed coverage. Include a case where adding more runs would have missed the underlying problem.

For this onsite Chennai position, useful questions concern access to hardware, how teams share test benches and who reviews failures before release. Ask which device families and interfaces are involved so that you can focus your preparation on the relevant tools.`],
  ["c4c8bb71-9c00-410d-8c48-6014bed21c00", `You upload a document, see a success message and close the browser. Later, the document is missing from your account. Where should the test have ended?

This is a useful practice problem for the CACTUS software testing internship. It gives a fresher a way to demonstrate test planning, manual execution and written communication using a familiar workflow. You can do the exercise with a class project and a dummy file.

## Designing your first test plan

Begin with the promise made to the user. If a saved document should be available later, the test needs to include a fresh session. Write down the starting account, the file you will use and how you will recognise the correct version after signing in again.

### Try three variations

- Upload a supported file, reload the page and download it. Compare the contents with the original.
- Try an unsupported file and check whether the message tells you how to recover.
- Upload two files with the same name and different contents. Record what happens to the first version.

The third case may reveal an unanswered product question. Some tools keep both versions, while others replace the earlier file. Check the intended behaviour before calling the result a defect.

## Writing for a teammate working remotely

Imagine the developer opens your report several hours later. Give them a short path to the issue. Include the browser, starting state, exact steps, expected result and actual result. A screenshot of an empty list is more useful when paired with the earlier confirmation and a timestamp.

### Retest a fix and look nearby

After a fix, repeat the original sequence with the same file. Then test a different filename and a second account you control in the demo. Check that the right document appears for each user. This is a practical way to explain the difference between confirming a fix and checking for regressions.

## Building a portfolio as a fresher

Package the test plan, one defect report and a brief retest note in a folder a reviewer can open. Include one decision you made about priority. Losing a saved document and displaying an incorrect icon have very different consequences for a user facing a submission deadline.

The listing describes a remote-first arrangement with occasional Mumbai travel. Ask how much notice interns receive for visits and how feedback on test cases is shared during the first few weeks.`],
  ["527f5fcf-8f93-41e0-bd42-8891f030050f", `A caller says, “My application has stopped working and I have a meeting in ten minutes.” You have two tasks straight away. Find out what is blocking the meeting and give the caller a clear idea of what happens next.

The Accenture opening in Coimbatore combines customer communication with installation, configuration and troubleshooting. You can practise those skills together, even if your experience so far comes from helping classmates in a computer lab.

## What ownership sounds like on a support call

Start with a question the caller can answer without knowing technical terms. Ask what they see after selecting the application icon. A missing shortcut, a sign-in prompt and an application that closes immediately point to different next steps.

### Narrow down the problem

Suppose the caller can open the application, but it repeatedly asks them to sign in. Ask when it last worked and whether another approved service is affected. Record the exact message without collecting passwords or one-time codes.

- Confirm the immediate task and how many people are affected.
- Check the application version and any recent changes the caller remembers.
- Explain the next approved step and agree on a time for an update.

## Explaining a technical step clearly

Try giving a friend directions to find an application’s version number without looking at their screen. Pause after each instruction and ask what appears. If their menu differs from yours, use the labels they can see to guide the next step.

After the issue appears resolved, ask the caller to repeat the task that originally failed. Opening a programme is only part of the check if the caller needs to join a meeting or access a particular document.

### Leave a useful handover

A sample ticket might read, “The desktop app returns to sign-in after launch. The browser version works. One user affected since this morning. Version recorded. Desktop issue remains open. Next update agreed for 11 am.” This gives the next person a starting point and preserves the commitment made to the caller.

## Preparing for a first support role

Choose an example where you explained something technical to someone unfamiliar with the tool. Describe your first assumption, the observation that changed it and how you confirmed the person could continue independently. Be specific about which steps you carried out yourself.

The listing accepts graduates from any stream and describes onsite work. Confirm the office location, working hours and training arrangements before planning your commute. Ask what issues a new representative handles independently and when a specialist takes over.`],
]);
