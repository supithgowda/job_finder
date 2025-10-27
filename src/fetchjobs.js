import axios from "axios";

const fetchJobs = async (query) => {
  const options = {
    method: "GET",
    url: `https://jsearch.p.rapidapi.com/search`,
    params: { query, num_pages: 1 },
    headers: {
      "X-RapidAPI-Key": import.meta.env.VITE_RAPIDAPI_KEY,
      "X-RapidAPI-Host": import.meta.env.VITE_RAPIDAPI_HOST,
    },
  };

  try {
    const response = await axios.request(options);
    console.log(response.data);
    return response.data.data;
  } catch (error) {
    console.error("API Error:", error);
    return [];
  }
};

export default fetchJobs;
