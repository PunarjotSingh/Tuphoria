import React from "react";

const Sidebar = ({ menuItems }) => {
  return (
    <div className="w-64 bg-gray-900 text-white h-screen p-4">
      <h2 className="text-xl font-bold mb-4">Admin Dashboard</h2>
      <ul>
        {menuItems.map((item) => (
          <li key={item.name} className="mb-2">
            <a href={item.link} className="hover:text-blue-400">
              {item.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
