# Graph Rendering Fix

## Issue
The graph was not showing up on the Dashboard.

## Cause
The `StockChart` component was defined as a `const` *after* it was used in the `DashboardPage`. In JavaScript, variables defined with `const` are not accessible before their definition (Temporal Dead Zone).

## Fix
Changed `StockChart` to a **Function Declaration** (`function StockChart(...)`).
*   Function declarations are "hoisted" to the top of the file, meaning they can be used anywhere in the file, even before they are defined.
*   This ensures the Dashboard can correctly render the graph.

## Verification
1.  Refresh the Dashboard.
2.  The "Financial Overview" graph should now be visible.
3.  You should see the "LIVE DATA" indicator pulsing.
