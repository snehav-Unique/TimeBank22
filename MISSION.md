# The Mini-Dora Army

## Task plan

Build TimeBank 22, a gadget that lends a student time for a goal today by showing which activities would be shortened tomorrow. The frontend agent designs the request and preview, the testing agent checks limits and undo, and the documentation agent writes the setup guide. I integrate their work, compare the preview with actual deductions, fix failures and rerun checks before publishing.

## Frontend prompt

New task. Build TimeBank 22 in TimeBank22/index.html and styles.css only. Create a polished playful Dora-Code time bank dashboard, sky blue illustrated clouds, navy ink, butter yellow primary buttons, round sporty headings, cream ticket-style cards. Hero text 'Borrow time from tomorrow.' Include an illustration via src='crew.svg' that I supply. Make a clean responsive two-column form and live timeline. Required IDs: goal (text input default Finish my prototype), amount (range 5-90 step 5 default 30), minutes (output), timeline (div), advice (div), borrow (button), undo (button), history (div), reset (button), status (aria-live). timeline contains .slot rows with strong, span and progress elements. history contains p tags. Include script engine.js then app.js deferred. Deliver quickly within 2 minutes, no dependencies, no other files.

## Testing prompt

New task. In TimeBank22/tests/time.test.cjs write dependency-free Node tests for ../engine.js exporting initial(), preview(state,minutes), borrow(state,goal,minutes), undo(state). State = {slots:[{name,minutes,min}],history:[]}. preview returns {available, cuts:[integer per slot],ok}. Borrow returns new state reducing flexible slots by minutes and appending {goal,minutes,cuts}, undo returns previous state. Invalid amounts (not integer multiples of 5 between 5 and 90), insufficient time or blank goal must throw on borrow. Test conservation, immutability, exact capacity, repeated trades, undo, locked slots. Run tests and report actual issues without editing engine. Finish quickly.

## Documentation prompt

New task. Write TimeBank22/README.md only for TimeBank 22 by Sneha V, a playful time borrowing simulator. Describe how three Mini-Doras scan flexible minutes, protect minimum commitments and preview the cost of extending today's goal by 5–90 minutes from tomorrow's schedule. Borrow, undo last trade, reset, localStorage. Open index.html, tests node tests/time.test.cjs. Explain simulated planning and three agent roles. Keep concise and check filenames. Work quickly.

## One bug and its fix

The testing agent tried two activities with three spare minutes each. The preview counted six minutes, but neither activity could give a full five-minute block. The allocation loop froze. I rounded each activity's spare minutes down to a multiple of five before adding them. The regression test now confirms the request is rejected without changing either activity.

## Repo

https://github.com/snehav-Unique/TimeBank22
