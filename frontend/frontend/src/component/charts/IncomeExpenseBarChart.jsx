import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
  } from "chart.js";
  
  import { Bar } from "react-chartjs-2";
  
  ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
  );
  
  function IncomeExpenseBarChart({
    totalIncome = 0,
    totalExpense = 0,
  }) {
    const data = {
      labels: ["Income", "Expense"],
  
      datasets: [
        {
          label: "Amount in Rs.",
          data: [
            Number(totalIncome),
            Number(totalExpense),
          ],
  
          backgroundColor: [
            "rgba(34, 197, 94, 0.75)",
            "rgba(239, 68, 68, 0.75)",
          ],
  
          borderColor: [
            "#22c55e",
            "#ef4444",
          ],
  
          borderWidth: 1,
          borderRadius: 10,
        },
      ],
    };
  
    const options = {
      responsive: true,
      maintainAspectRatio: false,
  
      plugins: {
        legend: {
          display: false,
        },
  
        tooltip: {
          callbacks: {
            label: (context) => {
              return `Rs. ${Number(
                context.raw
              ).toLocaleString("en-NP")}`;
            },
          },
        },
      },
  
      scales: {
        x: {
          ticks: {
            color: "#cbd5e1",
          },
  
          grid: {
            display: false,
          },
        },
  
        y: {
          beginAtZero: true,
  
          ticks: {
            color: "#94a3b8",
  
            callback: (value) => {
              return `Rs. ${Number(value).toLocaleString(
                "en-NP"
              )}`;
            },
          },
  
          grid: {
            color: "rgba(148, 163, 184, 0.12)",
          },
        },
      },
    };
  
    return (
      <div className="income-expense-chart">
        <Bar data={data} options={options} />
      </div>
    );
  }
  
  export default IncomeExpenseBarChart;