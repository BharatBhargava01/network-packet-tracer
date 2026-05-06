import { Line } from "react-chartjs-2";

function ChartView({ packets }) {
  const data = {
    labels: packets.map((_, i) => i),
    datasets: [
      {
        label: "Packet Arrival Time",
        data: packets.map(p => p.timestamp % 1000)
      }
    ]
  };

  return <Line data={data} />;
}

export default ChartView;