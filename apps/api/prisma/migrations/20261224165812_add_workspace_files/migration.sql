-- CreateTable
CREATE TABLE "WorkspaceFile" (
    "userId" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkspaceFile_pkey" PRIMARY KEY ("userId","ticketId","path")
);

-- AddForeignKey
ALTER TABLE "WorkspaceFile" ADD CONSTRAINT "WorkspaceFile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceFile" ADD CONSTRAINT "WorkspaceFile_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Reword three tickets so that each point can be tested against the code.
UPDATE "Ticket" SET "criteria" = ARRAY['createReport throws an Error with a clear message when the title is empty or only spaces', 'Spaces around a valid title are removed', 'Valid titles are still accepted'] WHERE "key" = 'HD-1';
UPDATE "Ticket" SET "criteria" = ARRAY['filterByStatus accepts All, Open or Closed', 'All returns every report', 'Open and Closed return only matching reports', 'The original list is not changed'] WHERE "key" = 'HD-3';
UPDATE "Ticket" SET "criteria" = ARRAY['searchByTitle matches any part of the title', 'Upper and lower case are treated the same', 'An empty search returns every report'] WHERE "key" = 'HD-5';
UPDATE "Ticket" SET "criteria" = ARRAY['formatDate in dates.ts formats dates like 5 Mar 2026', 'The list, details and closed summary all use it'] WHERE "key" = 'HD-6';
