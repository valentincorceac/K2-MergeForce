//document.addEventListener("DOMContentLoaded", () => {
/*
- `/api/events` – 200 och en lista med evenemang.
- `/api/events/1` – 200 och ett evenemang. Testa `/api/events/9999` för 404.
- `/api/test/empty` – 200 och en tom lista (`[]`).
- `/api/test/error` – 500 och ett simulerat fel.
*/

const dialog = document.querySelector("#eventDialog");
const content = document.querySelector("#dialogContent");
const apiStatus = document.getElementById("apiStatus");
const apiSearch = document.querySelector("#api-event-search");
const loadBTN = document.getElementById("loadBTN");
const apiURL = "http://localhost:5043/api/events";
const apiEventList = document.getElementById("apiEventLoader");
const apifilter = document.getElementById("api-load-filter");


//En tom array[] som sedan hämtar data/lista för att fylla den.
let apifilterEvent = [];
//visar om en hämtning har lyckas.
let apiLoaded = false;

loadExampleEvents();

function showFilterCategory() {
    const selectedCategory = apifilter.value;
    const searchText = apiSearch.value.trim().toLowerCase();
    const matches = apifilterEvent.filter(event => {
        const matchesFilter = selectedCategory === "" || event.category === selectedCategory;
        const matchesSearch = event.title.toLowerCase().startsWith(searchText);
        return matchesFilter && matchesSearch;
    });
  
    apiEventList.replaceChildren();

    for (const event of matches) {
        const eventCard = document.createElement("article");

        eventCard.tabIndex = 0;
        eventCard.setAttribute("role", "button");

        eventCard.className = `eventlist`;
        eventCard.id = `${event.id}`;
        
        const title = document.createElement("h3");
        title.textContent = `${event.title}`;

        const category = document.createElement("p");
        category.textContent = `${event.category}`;

        eventCard.append(title, category);
        eventCard.addEventListener("click", () => openDialog(event));
        
        eventCard.addEventListener("keydown", (e) => {
            if(e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openDialog(event);                               
            }
        });

        apiEventList.append(eventCard);
    }

    if (matches.length === 0) {
        apiStatus.textContent = "Inga evenemang stämmer med dina val";
    }else {
        apiStatus.textContent = `${matches.length} Evenemang visas.`;
    }
}

async function loadExampleEvents() {
    apiLoaded = false;
    apifilterEvent = [];
    apiStatus.textContent = "Hämtar event...";
    apifilter.replaceChildren(new Option("Alla event", ""));
    loadBTN.disabled = true;

    let userMessage = "Evenemang kunde inte hämtas";

    try {
        const response = await fetch(apiURL);

        if (!response.ok) {
            if (response.status === 404) {
                userMessage = "Evenemang kunde inte hittas";
            }else if (response.status >= 500 && response.status <= 599) {
                userMessage = "Tjänsten har problem.försök igen senare";
            }
            throw new Error(`HTTP-fel: ${response.status}`);
        }

        const events = await response.json();
        apifilterEvent = events;
        apiLoaded = true;
        //new Set sparar bara unika värden, [..] gör om Set:en till en vanlig array.
        const categories = [...new Set(apifilterEvent.map(event => event.category))];

        for (const category of categories) {
            apifilter.append(new Option(category, category));
        }

        if (apifilterEvent.length === 0) {
            apiEventList.replaceChildren();
            buildEventSelect([]);
            apiStatus.textContent = "Det finns inga event att visa.";
            return;
        }

        buildEventSelect(apifilterEvent);

        showFilterCategory();
    } catch (error) {
        console.error("Kunde inte hämta event. Se network för mer information.");
        apiStatus.textContent = userMessage;
    }finally {
        loadBTN.disabled = false;
    }
}

function buildEventSelect(eventList) {
    selectEvent.replaceChildren();
    const firstChoice = document.createElement("option");
    firstChoice.value = "";
    firstChoice.textContent = "Välj ett evenemang";
    selectEvent.appendChild(firstChoice);

    eventList.forEach(ev => {
        const option = document.createElement("option");
        option.value = ev.id;
        option.textContent = ev.title;
        selectEvent.appendChild(option);
    });
}

document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

function openDialog(ev) {
    content.replaceChildren();
    const startsAt = new Date(ev.startsAt);
    const eventTime = startsAt.toLocaleTimeString("sv-SE", {hour:"2-digit", minute:"2-digit"});
    const eventdate = startsAt.toLocaleDateString("sv-SE");
    const title = document.createElement("h3");
    title.textContent = `${ev.title}`;
    const description = document.createElement("p");
    description.textContent = `${ev.description}`;
    const venue = document.createElement("p");
    venue.textContent = `${ev.venue}`;
    const organizer = document.createElement("p");
    organizer.textContent = `${ev.organizer}`;
    const time = document.createElement("p");
    time.textContent = `${eventTime}`;
    const date = document.createElement("p");
    date.textContent = `${eventdate}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent ="Anmälan";
    btn.addEventListener("click", () => {
        dialog.close();
        selectEvent.value = ev.id;
        bookingForm.scrollIntoView({ behavior: "smooth", block: "start"});
    });

    content.append(title, venue, organizer, time, date, description);
    content.appendChild(btn);

    dialog.showModal();   
}

loadBTN.addEventListener("click", loadExampleEvents);

apifilter.addEventListener("change", () => {
    if (apiLoaded) showFilterCategory();
});

apiSearch.addEventListener("input", () => {
    if (apiLoaded) showFilterCategory();
});

const bookingForm = document.querySelector("#booking form");
const feedback = document.getElementById("feedback");
const selectEvent = document.querySelector("#selectEvent");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");

console.log("phoneInput:", phoneInput);
console.log("bookingForm:", bookingForm);

    

// Mahmoud: Samlar felhanteringen i en funktion. aria-invalid markerar felet, aria-describedby kopplar meddelandet och focus hjälper användaren att rätta.
function showFieldError(field, message) {
    feedback.textContent = message;
    feedback.classList.add("error");
    feedback.classList.remove("success");

    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "feedback");
    field.focus();
}
//lyssnar efter input i telefonfältet, användaren kan bara skriva 10 siffror och automatiskt ha ett bindestreck - 
const maxPhoneDigits = 10;

phoneInput.addEventListener("input", () => {
    const digits = phoneInput.value.replace(/\D/g, "").slice(0, maxPhoneDigits);
//slice klipper ut en del av en sträng utan att ändra orginalet. sifforna delas upp i 2 delar. Index 0,1,2 - XXXX
    if (digits.length > 3) {
        phoneInput.value = `${digits.slice(0,3)}-${digits.slice(3)}`;
    } else {
        phoneInput.value = digits;
    }
});

bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const eventValue = selectEvent.value;

    // Mahmoud: Rensar tidigare fel före ny validering så att rättade fält inte behåller felmarkeringen.
    for (const field of [nameInput, emailInput,phoneInput, selectEvent]) {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
    }

    feedback.textContent = "";
    feedback.classList.remove("error", "success");

    // Mahmoud: Ersätter den gemensamma tomfältskontrollen med separata kontroller och meddelanden. return stoppar flödet vid fel.
    if (name === "") {
        showFieldError(nameInput, "Ange ditt namn.");
        return;
    }

    if (email === "") {
        showFieldError(emailInput, "Ange din e-postadress.");
        return;
    }

    if (phone === "") {
        showFieldError(phoneInput, "Ange ditt telefonnummer.");
        return;
    }
    // Användaren kan minst skriva 7 siffor. \D = enbart skriva siffra och /g = global, alla träffar.
    const minPhoneDigits = 7;
    const digitsOnly = phone.replace(/\D/g, "");
    // kontrollerar antalet siffor är mindre än 7 eller större än 10 = logiskt eller. 
    if (digitsOnly.length < minPhoneDigits || digitsOnly.length > maxPhoneDigits) {
        showFieldError (phoneInput, `Ange ett telefonnummer med ${minPhoneDigits}-${maxPhoneDigits} siffror, till exempel 070-1234567`
        );
        return;
    }
    
    // Mahmoud: Använder e-postfältets validity efter trimning i stället för enkel kontroll av @ och punkt. Detta kontrollerar format, inte att adressen finns.
    emailInput.value = email;

    if (!emailInput.validity.valid) {
        showFieldError(
            emailInput,
            "Ange en giltig e-postadress, till exempel namn@example.se."
        );
        return;
    }

    // Mahmoud: Visar ett eget fel för saknat evenemang och flyttar fokus till rullistan.
    if (eventValue === "") {
        showFieldError(selectEvent, "Välj ett evenemang.");
        return;
    }

    const eventName =
        selectEvent.options[selectEvent.selectedIndex].text;

    // Mahmoud: Förtydligar att bekräftelsen inte innebär en sparad anmälan. textContent visar inmatning som text.
    // Visar användarens uppgifter som text, inte HTML.
    feedback.textContent =
        `Tack ${name}! Du har valt ${eventName}. ` +
        "Ingen anmälan har skickats eller sparats.";

    feedback.classList.add("success");
    bookingForm.reset();
  
});


// ===============================
// PREVIOUS IMPLEMENTATION 
// Kept for project history.
// ===============================

// api

// async function loadExempelEvents(){
//     apiStatus.textContent = "Hämtar evenemang...";

//     apiEventList.replaceChildren();
    
//     loadBTN.disabled = true;

//     let userMessage = "Evenemang kunde inte hämtas. Försök igen.";

//     try{
//         const response = await fetch(apiURL);

//         if(!response.ok){
//             if(response.status === 404){
//                 userMessage = "Evenemang kunde inte hittas.";
//             }else if(response.status >= 500 && response.status <= 599){
//                 userMessage = "Tjänsten har problem. Försök igen senare";
//             }
//             throw new Error(`Http-fel: ${response.status}`);
//         }

//         const events = await response.json();
//         apifilterEvent = events;

//         apiLoaded = true;
        
//         if(events.length === 0){
//             apiStatus.textContent = "Det finns inga evenemang att visa";
//             return;
//         }


//         console.log(events);
//         for (const event of events) {
//             const eventCard = document.createElement("article");
//             eventCard.className = `eventlist`;
//             eventCard.id = `${event.id}`;
//             const startsAt = new Date(event.startsAt);
//             const eventTime = startsAt.toLocaleTimeString("sv-SE", {hour:"2-digit", minute:"2-digit"});
//             const eventdate = startsAt.toLocaleDateString("sv-SE");

//             const title = document.createElement("h3");
//             title.textContent = `${event.title}`;
//             const venue = document.createElement("p");
//             venue.textContent = `${event.venue}`;
//             const organizer = document.createElement("p");
//             organizer.textContent = `${event.organizer}`;
//             const time = document.createElement("p");
//             time.textContent = `${eventTime}`;
//             const date = document.createElement("p");
//             date.textContent = `${eventdate}`;
//             const category = document.createElement("p");
//             category.textContent = `${event.category}`;
//             const description = document.createElement("p");
//             description.textContent = `${event.description}`;
           

//             eventCard.append(title, venue, organizer, time, date, category, description);
//             apiEventList.append(eventCard);

//         }

//         apiStatus.textContent = `${events.length} evenemang hämtades`;

//     }catch(error){
//         console.error("Kunde inte hämnta exempelevents. Se network för mer information");
//         apiStatus.textContent = userMessage;
//     }finally{
//         loadBTN.disabled = false;
//     }
// }

// loadBTN.addEventListener("click", loadExempelEvents);

// apifilter.addEventListener("change", () => {
//     if (apiLoaded) showFilterCategory();
// });

// apiSearch.addEventListener("input", () => {
//     if (apiLoaded) showFilterCategory();
// });

        // for (const event of events) {
        //     const eventCard = document.createElement("article");
        //     eventCard.className = `eventlist`;
        //     eventCard.id = `${event.id}`;
  
        //     const title = document.createElement("h3");
        //     title.textContent = `${event.title}`;

        //     const category = document.createElement("p");
        //     category.textContent = `${event.category}`;

        //     eventCard.append(title, category);
        //     eventCard.addEventListener("click", () => openDialog(event));
        //     apiEventLoader.append(eventCard);

        // }

// Dölj hides events that have started

//const now = Date.now();

// eventList.forEachr(card => {
//     const startTime = Date.parse(card.dataset.start);
//     if (!Number.isFinite(startTime) || startTime <= now) {
//         card.remove();
//     }
// });

//----------


//search bar -------------------
//const searchForm = document.querySelector("#search-form");
//const searchBar = document.querySelector("#search-bar");
//const searchFeedback = document.querySelector("#search-feedback");
//const searchFeedbackField = document.querySelector(".search-feedback-field");
//const eventList = document.querySelectorAll(".eventlist");

// searchForm.addEventListener("input", event => {
//     event.preventDefault();

//     let eventMatch = false;
//     const searchValue = searchBar.value.toLowerCase().trim();    

//     eventList.forEach(card => {
//         const eventTitle =  card.querySelector("h3").textContent.toLowerCase();
//         if (eventTitle.startsWith(searchValue)){
//         card.style.display = "";
//         searchFeedbackField.classList.remove("error");
//         searchFeedback.textContent = "";
//         eventMatch = true;
//     } 
//     else {
//         card.style.display = "none";
//     }
    
//     if (eventMatch) {
//     searchFeedbackField.classList.remove("error");
//     searchFeedback.textContent = "";
//     } else {
//         searchFeedbackField.classList.add("error");
//         searchFeedback.textContent = "Inga evenemang matchar din sökning.";
//     }

//     });

// });

//--------------


// category filter ----------

//const articles = document.querySelectorAll("main article");

// apifilter.addEventListener("change", function () {
//     articles.forEach(function (a) {
//         a.hidden = val.value !== "event" && a.id !== val.value;
//     });
// });

//----------

// max --------------

// maxtak på bokning
// const eventData = [
//     {id: "code-night", max: 50, booked: 50 }, 
//     {id: "game-night", max: 50, booked: 27 },
//     {id: "movie-night", max: 100, booked: 48 }
// ];

// function updateEventAvailability() {
//     Array.from(selectEvent.options).forEach(option =>  {
//         const val = option.value
//         const eventItem = eventData.find(e => e.id === val);

//         if (eventItem) {
//             const remaining = eventItem.max - eventItem.booked;
//             let cleantext = option.text.split(" (")[0];

//             if (remaining <= 0) {
//                 option.text = `${cleantext} - FULLBOKAT`;
//                 option.disabled = true;
//             } else {
//                 option.text = `${cleantext} (${remaining} platser kvar)`;
//             }
//         }
//     });
// }


//----------------

//max2

// --- NY KONTROLL: Kolla om evenemanget är fullbokat ---
    //         const selectedEventData = eventData.find(e => e.id === eventValue);
    //         if (selectedEventData && selectedEventData.booked >= selectedEventData.max) {
    //             showFieldError(selectEvent, "FULLBOKAT: Det går inte att anmäla sig till detta evenemang.");
    //             return;
    // }

//---------


//});


