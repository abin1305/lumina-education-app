import axios from "axios";

export const generateCertificate = async (data: any) => {
  const res = await axios.post("http://localhost:5000/api/certificate/generate", data);
  return res.data;
};
