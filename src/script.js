import "./styles.css";
import { Country, State, City } from "country-state-city";

const allCountries = Country.getAllCountries();
const mainContainer = document.querySelector("#content");
const countriesSelect = document.querySelector("[data-all-countries]");
const citySelect = document.querySelector("[data-city-options]");
const cityLabel = document.querySelector("[data-all-cities-label]");
const citiesDiv = document.querySelector("[data-first-five-cities]");
const userCity = document.querySelector("[data-city]");
const formButton = document.querySelector("#formButton");
const cardContainer = document.querySelector("#wthCardContainer")

function drawCountriesOptions(countriesArray) {
  const options = countriesArray.map((country) => {
    const isGermany = country.isoCode === "DE";
    return new Option(country.name, country.isoCode, isGermany, isGermany);
  });
  countriesSelect.append(...options);
}

drawCountriesOptions(allCountries);

userCity.addEventListener("input", () => {
  citySelect.innerHTML = "";
  const countryCode = countriesSelect.value;
  const selectedCities = City.getCitiesOfCountry(countryCode);

  if (selectedCities.length === 0) {
    citySelect.style.display = "none";
    cityLabel.style.display = "none";
    return;
  }
  userCity.style.display = "block";
  cityLabel.style.display = "block";

  const userText = userCity.value.trim().toLowerCase();
  const filteredCities = selectedCities
    .filter(({ name }) => name.trim().toLowerCase().startsWith(userText))
    .slice(0, 9);
  if (filteredCities.length === 0) {
    citiesDiv.textContent = "No City like this...try something else";
    return;
  }
  citiesDiv.textContent = "";
  const options = filteredCities.map((city) => {
    return new Option(city.stateCode, city.name);
  });
  citySelect.append(...options);
});

async function getWeatherAPI({ latitude, longitude }) {
  const controller = new AbortController();
  const signal = controller.signal;
  const key = "PUT_YOUR_API_KEY_HERE";
  setTimeout(() => controller.abort(), 20000);

  const URL = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${latitude},${longitude}/next5days?unitGroup=metric&key=${key}`;
  let APIData = {};
  try {
    const response = await fetch(URL, { signal });
    const responseData = await response.json();
    APIData.temp = responseData.days[0].temp;
    APIData.description = responseData.days[0].description;
    APIData.humidity = responseData.days[0].humidity;
    APIData.wind = responseData.days[0].windspeed;
    return APIData;
  } catch (error) {
    if (error.name === "AbortError") {
      console.log(
        "Мы ждали слишком много, сервер перегружен, попробуйте снова позже",
      );

      return null;
    } else {
      console.log(`Error: ${error}`);

      return null;
    }
  }
}

function drawWeatherCard(city, temp, description, humidity, wind) {
  cardContainer.innerHTML=""
  let wCard = document.createElement("div");
  wCard.classList.add("weather-card");
  
  wCard.innerHTML = `
          
            <div class="weather-info">
                <span class="weather-city">${city}</span>
                <span class="weather-temp">${temp}°C</span>
                <span class="weather-desc">${description}</span>
            </div>
            <div class="weather-details">
                <div>💧 Humidity: ${humidity}%</div>
                <div>💨 Wind: ${wind} m/sec</div>
            </div>
        
    `;
  cardContainer.appendChild(wCard);
}

formButton.addEventListener("click", async (event) => {
  event.preventDefault();
  
  const countryCode = countriesSelect.value;
  const selectedCities = City.getCitiesOfCountry(countryCode);
  const searchedCity = selectedCities.find(
    ({ name }) => name === userCity.value,
  );
  let cityGeoData = {
    name: "",
    latitude: "",
    longitude: "",
  };
  if (searchedCity !== undefined) {
    cityGeoData.name = searchedCity.name;
    cityGeoData.latitude = searchedCity.latitude;
    cityGeoData.longitude = searchedCity.longitude;

    let currentWeather = await getWeatherAPI(cityGeoData);
    drawWeatherCard(
      cityGeoData.name,
      currentWeather.temp,
      currentWeather.description,
      currentWeather.humidity,
      currentWeather.wind,
    );
  } else {
    return;
  }
});
