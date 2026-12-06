# learnthrou

A website where one teacher publishes lessons and quizzes for a Grade 10 English class, and students study and answer them on their phones.

## People

**Teacher**:
The one person who adds **Sessions**, **Materials** and **Quizzes**, and reads every **Student's** **First attempt**. The developer creates this account.
_Avoid_: Admin, instructor

**Student**:
A learner in the class who signs up themselves, studies **Materials** and takes **Quizzes**.
_Avoid_: User, learner, participant

**Demo account**:
A shared, ready-made **Student** login that event visitors and judges use to try the site. It never appears in the **Teacher's** results.
_Avoid_: Guest, test user

**Class code**:
The code the **Teacher** gives the class; a **Student** needs it to sign up.
_Avoid_: Invite code, join code, enrolment key

## Content

**Course**:
One subject taught to one class. There is currently a single Course: Grade 10 English.
_Avoid_: Class, subject, module

**Session**:
One lesson within a **Course**, holding its **Materials** and at most one **Quiz**.
_Avoid_: Meeting, class day, chapter, unit

**Material**:
Learning content inside a **Session**, viewed on the site and never downloaded. Currently always slides.
_Avoid_: Resource, file, content

**Quiz**:
The set of **Questions** belonging to a **Session**, with a **Deadline**.
_Avoid_: Test, exam, assessment, assignment

**Question**:
One item in a **Quiz**: either a **Multiple choice question** or an **Essay question**.
_Avoid_: Item, problem

**Multiple choice question**:
A **Question** with several options of which exactly one is correct, scored automatically.
_Avoid_: MCQ, objective question

**Essay question**:
A **Question** the **Student** answers by typing free text. It is read by the **Teacher**, never scored by the site.
_Avoid_: Open question, written question, short answer

**Deadline**:
The date and time by which a **Quiz** should be submitted. Submitting after it is allowed but makes the **Submission** **Late**.
_Avoid_: Due date, time limit

## Answering

**Attempt**:
One pass at a **Quiz** by a **Student**, from opening it to submitting it. An Attempt that is never submitted leaves no record.
_Avoid_: Try, take

**Submission**:
The moment a **Student** sends an **Attempt**, together with its answers and the time it was sent.
_Avoid_: Response, entry

**First attempt**:
A **Student's** first **Submission** for a **Quiz**: the only one the **Teacher** sees and the only one scored.
_Avoid_: Official attempt, graded attempt

**Retake**:
Any **Attempt** after the **First attempt**. Allowed at any time, including after the **Deadline**, and never recorded.
_Avoid_: Resubmission, redo

**Late**:
The status of a **Submission** sent after the **Quiz's** **Deadline**.
_Avoid_: Overdue

**Appreciation message**:
A short encouraging phrase picked at random and shown to a **Student** after every **Submission**. It never reflects correctness.
_Avoid_: Feedback, result, score message
