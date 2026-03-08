import React from "react";
import { NavLink } from "react-router-dom";
import Slidebar from "../admin/adminslide";

const SubNav: React.FC = () => {
  const steps = [
    { label: "Basic Info", path: "/addcourse" },
    { label: "Course content", path: "/admincontent" },
    { label: "Others", path: "/others" },
  ];

  return (
    <div className="flex">
      {/* Sidebar */}
      

      {/* Main Content Area */}
      <div className="ml-60 w-full">
        {/* FIXED STEP NAV */}
        <div className="fixed top-50 left-60 right-0  z-40  px-8 py-4">
          <div className="flex items-center">
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;

              return (
                <NavLink
                  key={step.label}
                  to={step.path}
                  className={({ isActive }) =>
                    `px-5 py-1 text-sm font-medium border cursor-pointer
                    ${
                      isActive
                        ? "bg-blue-100 text-blue-600 border-blue-300"
                        : "bg-gray-100 text-gray-500 border-gray-300"
                    }
                    ${index !== 0 ? "-ml-1" : ""}
                    `
                  }
                  style={{
                    clipPath: isLast
                      ? "polygon(0 0, 100% 0, 100% 100%, 0 100%, 5% 50%)"
                      : "polygon(0 0, 92% 0, 100% 50%, 92% 100%, 0 100%, 5% 50%)",
                  }}
                >
                  {step.label}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* PAGE CONTENT (push down to avoid overlap) */}
        
      </div>
    </div>
  );
};

export default SubNav;
