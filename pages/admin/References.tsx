import React, { useState } from "react";
import Slidebar from "../admin/adminslide";
import { Plus, ExternalLink, Edit, Trash2 } from "lucide-react";

/* ---------------- DATA ---------------- */

const referenceData = [
  {
    id: 1,
    title: "React Official Documentation",
    category: "Development",
    url: "https://react.dev",
    addedOn: "2024-05-01",
    status: "Active",
  },
  {
    id: 2,
    title: "Figma UI Design Guide",
    category: "Design",
    url: "https://www.figma.com",
    addedOn: "2024-05-05",
    status: "Active",
  },
  {
    id: 3,
    title: "MongoDB University",
    category: "Database",
    url: "https://university.mongodb.com",
    addedOn: "2024-05-10",
    status: "Inactive",
  },
];

/* ---------------- COMPONENT ---------------- */

const References: React.FC = () => {
  const [search, setSearch] = useState("");

  const filteredReferences = referenceData.filter(
    (ref) =>
      ref.title.toLowerCase().includes(search.toLowerCase()) ||
      ref.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Sidebar */}
      <Slidebar />

      {/* Main Content */}
      <div className="ml-60 w-full p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold">References</h2>
            <p className="text-sm text-gray-500">
              Admin / References
            </p>
          </div>

          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-md">
            <Plus size={16} /> Add Reference
          </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-md border mb-6 w-96">
          <input
            type="text"
            placeholder="Search references..."
            className="w-full outline-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Reference Table */}
        <div className="bg-white border rounded-md overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-center px-4 py-3">Added On</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredReferences.map((ref) => (
                <tr
                  key={ref.id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium">
                    {ref.title}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {ref.category}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {ref.addedOn}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium
                        ${
                          ref.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                    >
                      {ref.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button className="p-1 text-indigo-600 hover:bg-indigo-50 rounded">
                        <Edit size={16} />
                      </button>
                      <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReferences.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-6 text-gray-500"
                  >
                    No references found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default References;
