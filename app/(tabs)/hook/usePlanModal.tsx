import { useState, useEffect } from 'react';

export const usePlanModal = () => {
  const [visible, setVisible] = useState(false);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [planType, setPlanType] = useState('beginner'); // beginner | expert

  const open = (type) => {
    setPlanType(type);
    fetchPlans(type);
    setVisible(true);
  };

  const close = () => {
    setVisible(false);
    setSelectedPlan(null);
    setPlans([]);
  };

  const fetchPlans = async (type) => {
    try {
      const url =
        type === 'beginner'
          ? 'https://www.emrfinancial.in/api/biginner_plan.php?action=get_beginner_plans'
          : 'https://www.emrfinancial.in/api/biginner_plan.php?action=get_expert_plans';

      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setPlans(json.data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  return {
    visible,
    plans,
    selectedPlan,
    setSelectedPlan,
    planType,
    open,
    close,
  };
};
