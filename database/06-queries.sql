-- Fråga: Vilka besökare har anmält sig till vilka evenemang?

-- En resultatrad representerar:
-- En anmälan med anmälnings-ID, besökarens namn, evenemangets titel,
-- datum, starttid och tidpunkt för registreringen.

-- Tabeller: dbo.Registration, dbo.Visitor och dbo.EventFlow.

-- Kopplingar:
-- dbo.Registration.VisitorId (FK) = dbo.Visitor.VisitorId (PK)
-- dbo.Registration.EventId (FK) = dbo.EventFlow.EventId (PK)

SELECT
    r.RegistrationId,
    v.VisitorName,
    e.Title AS EventTitle,
    e.EventDate,
    e.StartAt,
    r.RegisteredAt
FROM dbo.Registration AS r
INNER JOIN dbo.Visitor AS v
    ON v.VisitorId = r.VisitorId
INNER JOIN dbo.EventFlow AS e
    ON e.EventId = r.EventId
ORDER BY e.EventDate, e.StartAt, v.VisitorName;

-- UPPGIFT 2 – AGGREGAT

-- Fråga: Hur många anmälningar har varje evenemang?

-- En resultatrad representerar:
-- Ett evenemang med antalet anmälningar, även om antalet är noll.

-- Tabeller: dbo.EventFlow och dbo.Registration.

-- Koppling:
-- dbo.EventFlow.EventId (PK) = dbo.Registration.EventId (FK).

SELECT
    e.EventId,
    e.Title AS EventTitle,
    COUNT(r.RegistrationId) AS RegistrationCount
FROM dbo.EventFlow AS e
LEFT JOIN dbo.Registration AS r
    ON r.EventId = e.EventId
GROUP BY
    e.EventId,
    e.Title,
    e.StartAt
ORDER BY RegistrationCount DESC, e.StartAt ASC;

-- 3. Verifiera frågorna
  
-- För varje fråga:
-- Förutsäg ungefär hur många rader eller grupper som ska visas. - ca 10
-- Kontrollera underlaget med en enklare SELECT. - FROM Event
-- Kontrollera manuellt minst en rad eller grupp.- WHERE EventId = Fk.EventId  
-- Skriv en kort kommentar ovanför frågan. - På bokningar finns träningspass, där en resultatrad visar ett träningspass och Pass 1 räknas som 2 bokningar. 


