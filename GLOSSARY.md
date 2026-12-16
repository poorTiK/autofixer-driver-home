# Autofixer Driver Home

The language of the driver home screen: one car, the service items that it needs, and the insights about it.

## Language

**Driver**:
The person who owns the car and uses the app.
_Avoid_: User, customer, owner

**Mileage**:
The total distance that the car has travelled, in kilometers.
_Avoid_: Odometer, distance

**Service item**:
A part or a check of the car that needs service again and again: oil, brake pads, technical inspection, or tyres.
_Avoid_: Task, job, reminder

**Last service**:
The mileage and the date at which a service item was last serviced.

**Interval**:
The distance, the time, or both that can pass after the last service before a service item is due. When an item has both, the limit that comes first applies.
_Avoid_: Period, frequency

**Limit**:
One part of the interval of a service item: the distance or the time. Each limit has its own status.
_Avoid_: Threshold, constraint

**Used part**:
The share of the interval that has passed since the last service. It is 0% immediately after "Done" and more than 100% when the service item is overdue.
_Avoid_: Progress, wear

**Status**:
The condition of one service item: overdue, soon, or ok.
_Avoid_: State, severity

**Overdue**:
The status of a service item that is past its interval.
_Avoid_: Late, expired

**Soon**:
The status of a service item that is not overdue and has 1,500 km or less, or 30 days or less, before it is due.
_Avoid_: Upcoming, warning

**Needs attention**:
Describes a service item that is overdue or soon.

**Overall status**:
The worst status of all the service items. The car is OK only when every service item is ok.
_Avoid_: Car health, score

**Done**:
The driver's confirmation that a service item was serviced. It sets the last service to the current mileage and today.
_Avoid_: Complete, resolve, dismiss

**Tip**:
One short piece of advice for the driver.
_Avoid_: Recommendation, message

**AI insight**:
The content of the drawer: one tip with its image, and the monthly costs.
_Avoid_: AI Insights, suggestion

**Monthly cost**:
The total amount that the driver spent on the car in one calendar month.
_Avoid_: Expense, bill
