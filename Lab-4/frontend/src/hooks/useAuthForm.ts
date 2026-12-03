import { useState, type ChangeEvent } from "react";
import type { AuthFormData, AuthMode } from "../types/authTypes";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";

export default function useAuthForm(mode: AuthMode) {
  //states
  const [formData, setFormData] = useState<AuthFormData>({
    username: "",
    password: "",
  });
  const [postResponse, setPostReponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  //Handlers
  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOnSubmit = async (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setPostReponse("");
    try {
      const response = await axios.post(
        `http://localhost:3000/${mode}`,
        formData,
      );
      setPostReponse(response.data.message);
      if (mode == "login") {
        if (response.data.token) {
          Cookies.set("jwt-authentication", response.data.token, {
            sameSite: "strict",
            expires: 1 / 24,
          });
          navigate("/private");
        } else {
          setPostReponse("Authentication Token Not Found");
        }
      } else {
        setFormData({
          username: "",
          password: "",
        });
      }
    } catch (error) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        setPostReponse(
          error.response?.data.message ?? "Unable to connect. Please try again",
        );
      } else {
        setPostReponse("Something Went wrong!");
      }
    } finally {
      setLoading(false);
    }
  };

  return { formData, postResponse, loading, handleOnChange, handleOnSubmit };
}
