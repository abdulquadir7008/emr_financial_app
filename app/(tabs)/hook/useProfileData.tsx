import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function useProfileData() {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const storedUser = await AsyncStorage.getItem("userSession");

        if (!storedUser) {
          setError("No stored user found");
          setLoading(false);
          return;
        }

        const parsedUser = JSON.parse(storedUser);
        if (!parsedUser.user_id) {
          setError("User ID missing");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `https://www.emrfinancial.in/api/register.php?id=${parsedUser.user_id}`
        );

        const data = await response.json();
        setProfileData(data);
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(err.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  return { profileData, loading, error };
}
