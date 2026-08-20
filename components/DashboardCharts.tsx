"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";



export default function DashboardCharts({
  orders,
}: {
  orders: any[];
}) {



  const statusData = [

    {
      name: "Confirmed",
      value: orders.filter(
        (order) => order.status === "confirmed"
      ).length,
    },


    {
      name: "Pending",
      value: orders.filter(
        (order) => order.status === "pending"
      ).length,
    },

  ];





  return (

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">



      <div className="border rounded-xl p-6">

        <h2 className="text-xl font-bold mb-5">
          📊 Orders Status
        </h2>


        <ResponsiveContainer width="100%" height={300}>

          <BarChart data={statusData}>


            <XAxis dataKey="name" />

            <YAxis />

            <Tooltip />


            <Bar
              dataKey="value"
            />


          </BarChart>


        </ResponsiveContainer>


      </div>







      <div className="border rounded-xl p-6">


        <h2 className="text-xl font-bold mb-5">
          🛒 Order Distribution
        </h2>



        <ResponsiveContainer width="100%" height={300}>


          <PieChart>


            <Pie
              data={statusData}
              dataKey="value"
              nameKey="name"
              outerRadius={100}
              label
            >


              {
                statusData.map((entry,index)=>(

                  <Cell key={index}/>

                ))
              }


            </Pie>


            <Tooltip />

            <Legend />


          </PieChart>


        </ResponsiveContainer>



      </div>



    </div>

  );

}