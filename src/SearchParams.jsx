import { useState, useEffect } from "react";
import { URL } from "./constants";
import Result from "./Result";
import useBreedList from "./useBreedList";

const SearchParams = () => {
  const [location, setLocation] = useState("");
  const [animal, setAnimal] = useState("");
  const [animals, setAnimals] = useState([]);
  const [breed, setBreed] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [breeds] = useBreedList(animal);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPets();
    loadAnimals();
  }, []);

  async function loadAnimals() {
    try {
      const response = await fetch(URL + "/pets");
      const data = await response.json();

      const uniqueAnimals = [...new Set(data.pets.map((pet) => pet.animal))];
      setAnimals(uniqueAnimals);
    } catch (err) {
      setError(err.message);
      setAnimals(["bird", "cat", "dog"]);
    }
  }

  async function loadPets() {
    setLoading(true);
    try {
      let url = URL + "/pets?";

      const params = [];

      if (animal) params.push(`animal=${animal}`);
      if (breed) params.push(`breed=${breed}`);
      if (location) params.push(`city=${location.split(",")[0].trim()}`);
      if (availableOnly) params.push(`available=${availableOnly}`);

      url += params.join("&");

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Http error! status: ${response.status}`);
      }

      const data = await response.json();
      setPets(data.pets);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await loadPets();
  }

  return (
    <>
      <div className="search-params">
        <form onSubmit={handleSubmit}>
          <label htmlFor="location">
            Location
            <input
              id="location"
              value={location}
              placeholder="Location"
              onChange={(e) => setLocation(e.target.value)}
            />
          </label>

          <label htmlFor="animal">
            Animal
            <select
              id="animal"
              value={animal}
              onChange={(e) => {
                setAnimal(e.target.value);
                setBreed("");
              }}
            >
              <option value="">Select Animal</option>
              {animals.map((animal) => (
                <option key={animal} value={animal}>
                  {animal}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="breed">
            Breed
            <select
              id="breed"
              value={breed}
              disabled={!breeds.length}
              onChange={(e) => setBreed(e.target.value)}
            >
              <option value="">Select Breed</option>
              {breeds.map((breed) => (
                <option key={breed} value={breed}>
                  {breed}
                </option>
              ))}
            </select>
          </label>

          <button type="submit">Submit</button>
        </form>
      </div>
      {loading ? <div className="loading">Loading...</div> : <Result pets={pets} />}
      {error && <div className="error"><p>{error}</p></div>}
    </>
  );
};

export default SearchParams;

