import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
  } from "chart.js";
  
  import { Pie } from "react-chartjs-2";
  
  ChartJS.register(
    ArcElement,
    Tooltip,
    Legend
  );
  
  function ExpensePieChart({ expenses }) {
    const categoryTotals = {};
  
    expenses.forEach((expense) => {
      if (!categoryTotals[expense.category]) {
        categoryTotals[expense.category] = 0;
      }
  
      categoryTotals[expense.category] += Number(expense.amount);
    });
  
    const data = {
      labels: Object.keys(categoryTotals),
  
      datasets: [
        {
          data: Object.values(categoryTotals),
  
          backgroundColor: [
            "#7C5CFF",
            "#22C55E",
            "#EF4444",
            "#3B82F6",
            "#F59E0B",
            "#06B6D4",
            "#EC4899",
            "#8B5CF6",
            "#10B981",
          ],
  
          borderWidth: 1,
        },
      ],
    };
  
    return (
      <div
        style={{
          width: "420px",
          margin: "0 auto",
        }}
      >
        <Pie data={data} />
      </div>
    );
  }
  
  export default ExpensePieChart;