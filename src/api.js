import axios from "axios";

const API_URL = "http://127.0.0.1:8000"; // FastAPI backend

export const sendMessage = async (userId, query) => {
  try {
    const response = await axios.post(`${API_URL}/chat`, {
      user_id: userId,
      query: query,
    });
    return response.data.reply;
  } catch (error) {
    console.error("Error:", error);
    return "Sorry, something went wrong.";
  }
};
