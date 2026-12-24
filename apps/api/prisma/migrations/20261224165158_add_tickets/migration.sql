-- CreateEnum
CREATE TYPE "TicketType" AS ENUM ('BUG', 'FEATURE', 'REFACTOR');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE');

-- CreateTable
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "type" "TicketType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "criteria" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TicketProgress" (
    "userId" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'TODO',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TicketProgress_pkey" PRIMARY KEY ("userId","ticketId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_key_key" ON "Ticket"("key");

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketProgress" ADD CONSTRAINT "TicketProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketProgress" ADD CONSTRAINT "TicketProgress_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The Helpdesk backlog.
INSERT INTO "Ticket" ("id","projectId","key","position","type","title","description","criteria") VALUES
  ('ticket-hd-1','starter-project','HD-1',1,'BUG','Empty ticket titles are accepted','Staff can submit a problem report with a blank title, so the IT team cannot tell what is wrong.',ARRAY['A title that is empty or only spaces is rejected','The form shows a clear error message','Valid titles are still accepted']),
  ('ticket-hd-2','starter-project','HD-2',2,'BUG','Urgent reports are listed below minor ones','The report list is sorted by priority name alphabetically instead of by how urgent it is.',ARRAY['Order is Urgent, High, Medium, Low','Reports with equal priority show the newest first']),
  ('ticket-hd-3','starter-project','HD-3',3,'FEATURE','Filter reports by status','The IT team wants to see only the reports that are still open.',ARRAY['A filter offers All, Open and Closed','All is selected by default','An empty result shows a short message']),
  ('ticket-hd-4','starter-project','HD-4',4,'BUG','Closed reports can be closed again','Closing an already closed report overwrites the date it was first closed.',ARRAY['Closing a closed report changes nothing','The original closing date is kept']),
  ('ticket-hd-5','starter-project','HD-5',5,'FEATURE','Search reports by title','Finding an old report means scrolling through the whole list.',ARRAY['Search matches any part of the title','Upper and lower case are treated the same','Clearing the search shows every report']),
  ('ticket-hd-6','starter-project','HD-6',6,'REFACTOR','Date formatting is copied in three places','The same date formatting code is repeated, and the copies have started to differ.',ARRAY['One shared function formats dates','All three places use it','Dates look the same everywhere']);
