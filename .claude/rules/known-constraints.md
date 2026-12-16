# Known constraints: do not rediscover these

Each entry cost a crash or a debug loop to find, and the code does not show it. Read the relevant entries before you plan or change the surface that they name.

Add an entry only when all of these are true:

- The constraint is real. You saw the failure or read it in the primary documentation.
- The code that depends on it does not show it.
- A future session can break it by accident.

Use this format, below a heading for the surface: **The constraint in one sentence.** Then give the failure that it causes, and the file that depends on it.

There are no entries yet.
