# TimeBank 22

**Sneha V · Dora-Code · The Mini-Dora Army**

TimeBank 22 lets you try a scheduling trade. If you spend 20 extra minutes on today's goal, what would you give up tomorrow?

## Try a trade

1. Open `index.html` in a browser.
2. Enter today's goal and move the slider to choose 5 to 90 extra minutes in five-minute steps.
3. Review the proposed changes. One Mini-Dora finds flexible minutes in tomorrow's schedule, another protects the minimum time for each commitment, and the third shows what the trade would cost.
4. Choose **Borrow time** if the revised schedule works for you. Use **Undo last** to reverse the latest trade or **Reset** to restore the starting plan.

This is a planning simulation. It changes no calendar events. The app stores your plan in your browser's `localStorage`. Clearing site data can erase it, and it won't sync across devices.

## Run the tests

With Node.js installed, run this command from the project folder.

```sh
node --test tests/time.test.cjs tests/ui.test.cjs
```

## How we split the work

| Agent | Assignment |
| --- | --- |
| Frontend | Design the controls and make tomorrow's trade-offs easy to see. |
| Testing | Check borrowing limits, protected commitments and reversals. |
| Documentation | Explain the simulation, storage and test instructions. |
