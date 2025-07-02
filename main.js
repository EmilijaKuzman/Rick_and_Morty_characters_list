import { Character } from "./character.js";

const characters = [];
let page = 1;
let isLoading = false;
let hasMore = true;
let currentSearchTerm = "";
let currentStatus = "Any";

// Div za logo i pretragu
const searchContainer = document.createElement("div");
searchContainer.className = "searchContainer";

const imgLogo = document.createElement("img");
imgLogo.src = "logo.png";
imgLogo.className = "imgLogo";
searchContainer.appendChild(imgLogo);

const searchInput = document.createElement("input");
searchInput.type = "text";
searchInput.placeholder = "Search";
searchInput.className = "searchInput";
searchContainer.appendChild(searchInput);

document.body.appendChild(searchContainer);

// Telo stranice sa filterima i likovima
const bodyContainer = document.createElement("div");
bodyContainer.className = "bodyContainer";
document.body.appendChild(bodyContainer);

// Deo za filtere
const statusDiv = document.createElement("div");
statusDiv.className = "statusDiv";
bodyContainer.appendChild(statusDiv);

const statusText = document.createElement("div");
statusText.className = "statusText";
statusText.innerText = "Character status:";
statusDiv.appendChild(statusText);

const statusContainer = document.createElement("div");
statusContainer.className = "statusContainer";
statusDiv.appendChild(statusContainer);

// Div gde ce biti prikazani likovi
const charactersContainer = document.createElement("div");
charactersContainer.id = "characters-container";
bodyContainer.appendChild(charactersContainer);

// Poruka kada nije nadjen lik sa unetim podacima
const noResultsMessage = document.createElement("div");
noResultsMessage.className = "noResultsMessage";
noResultsMessage.style.display = "none";
noResultsMessage.innerText = "No characters found matching the selected filters.";
bodyContainer.appendChild(noResultsMessage);

// Fetch za likove sa linka
async function fetchCharacters(pageNumber, name = "", status = "Any") {
    if (isLoading || !hasMore) return;

    isLoading = true;

    try {
        // Pravi url sa parametrima stranice, imena i statusa
        let url = `https://rickandmortyapi.com/api/character?page=${pageNumber}`;
        if (name)
            url += `&name=${encodeURIComponent(name)}`;
        if (status !== "Any")
            url += `&status=${encodeURIComponent(status)}`;
        //console.log(url);
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404)
                hasMore = false;
            throw new Error("Error loading data");
        }

        const data = await response.json();

        // Provera da li ima jos stranica
        if (!data.info.next) {
            hasMore = false;
        }

        // Ako nema rezultata prikazuje se poruka
        if (!data.results || data.results.length === 0) {
            hasMore = false;
            noResultsMessage.style.display = "block";
            return;
        }

        // Ako ima rezultata sakrij poruku 
        noResultsMessage.style.display = "none";

        // Pravi objekat za likove
        data.results.forEach(c => {
            const character = new Character(
                c.id,
                c.name,
                c.status,
                c.species,
                c.gender,
                c.image
            );
            characters.push(character);

            character.drawCharacter(charactersContainer);
        });
        page++;

    } catch (error) {
        console.error("Error occurred:", error);
        hasMore = false;
        noResultsMessage.style.display = "block";
    } finally {
        isLoading = false;
    }
}

// Funkcija za pravljenje filtera za status likova 
function createStatusFilters(statuses) {
    statusContainer.innerHTML = "";

    statuses.forEach((status, index) => {

        const label = document.createElement("label");

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "statusFilter";
        radio.value = status;

        if (index === 0) radio.checked = true;
        label.appendChild(radio);
        label.append(" " + status);

        statusContainer.appendChild(label);
    });

    // Kada korisnik promeni status, resetuj i učitaj ponovo
    statusContainer.addEventListener("change", (event) => {
        if (event.target.name === "statusFilter") {
            currentStatus = event.target.value;
            resetCharacters();
            fetchCharacters(page, currentSearchTerm, currentStatus);
        }
    });
}

// Pomoćna funkcija za resetovanje prikaza i podataka
function resetCharacters() {
    characters.length = 0;
    charactersContainer.innerHTML = "";
    page = 1;
    hasMore = true;
    noResultsMessage.style.display = "none";
}

// Funkcija za automatsko učitavanje više likova kad se skroluje do dna
function onScroll() {

    // Visina prozora + koliko je skrolovano 
    let currentScroll = window.innerHeight + window.scrollY;

    // Ukupna visina stranice - 100 piksela
    let height = document.body.offsetHeight - 100;

    // Ako smo skoro došli do kraja stranice, učitaj još likova
    if (currentScroll >= height) {
        fetchCharacters(page, currentSearchTerm, currentStatus);
    }
}

// Dodajemo "debounce" na unos u pretragu
let debounceTimer;
searchInput.addEventListener("input", (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        currentSearchTerm = e.target.value.trim();

        resetCharacters();
        fetchCharacters(page, currentSearchTerm, currentStatus);

    }, 300);
});

// Dohvati jedinstvene statuse iz svih likova sa API-ja 
async function fetchUniqueStatuses() {
    const statuses = new Set();
    let url = "https://rickandmortyapi.com/api/character";

    statuses.add("Any");
    try {
        while (url) {
            const res = await fetch(url);
            const data = await res.json();
            data.results.forEach(c => {
                if (c.status) statuses.add(c.status);
            });
            url = data.info.next;
        }
        return [...statuses];
    } catch (error) {
        console.error("Error fetching statuses:", error);
        return [];
    }
}

// Funkcija koja pokreće program
async function init() {
    const statuses = await fetchUniqueStatuses();
    createStatusFilters(statuses);
    fetchCharacters(page);
}

// Event da prati skrol
window.addEventListener("scroll", onScroll);

// Pokreni inicijalizaciju
init();
