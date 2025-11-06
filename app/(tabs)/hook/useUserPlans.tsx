import { useState, useEffect, useCallback } from 'react';

export default function useUserPlans(userId) {
  const [userPlans, setUserPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUserPlans = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`https://www.emrfinancial.in/api/biginner_plan.php?action=get_user_plans&user_id=${userId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setUserPlans(data.data);
      } else {
        setUserPlans([]);
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUserPlans();
  }, [fetchUserPlans]);

  return { userPlans, setUserPlans, loading, error, refreshUserPlans: fetchUserPlans };
}
