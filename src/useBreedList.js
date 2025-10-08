import { useState, useEffect } from "react";
import { URL } from "./constants";

const breedCache = {};

export default function useBreedList(animal) {
  const [breedList, setBreedList] = useState([]);
  const [status, setStatus] = useState("unloaded");

  useEffect(() => {
    if (!animal) {
      setBreedList([]);
      setStatus("unloaded");
      return;
    }

    if (breedCache[animal]) {
      setBreedList(breedCache[animal]);
      setStatus("loaded");
      return;
    }

    async function requestBreeds() {
      setStatus("loading");
      try {
        const response = await fetch(`${URL}/breeds?animal=${animal}`);
        const data = await response.json();
        
        breedCache[animal] = data.breeds || [];
        setBreedList(breedCache[animal]);
        setStatus("loaded");
      } catch (err) {
        console.error(err);
        setBreedList([]);
        setStatus("error");
      }
    }

    requestBreeds();
  }, [animal]);

  return [breedList, status];
}

