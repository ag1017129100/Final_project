import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Edit, Trash2 } from "lucide-react";
import { factoryApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import FactoryModal from "@/components/factory-modal";

export default function FactoriesPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFactory, setEditingFactory] = useState(null);

  const { data: factories = [], isLoading } = useQuery({
    queryKey: ["/api/factories"],
    queryFn: factoryApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: factoryApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/factories"] });
      toast({ title: "Factory deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete factory", variant: "destructive" });
    },
  });

  const handleFactoryClick = (factory) => {
    setLocation(`/factories/${factory.id}/shops`);
  };

  const handleEdit = (factory, e) => {
    e.stopPropagation();
    setEditingFactory(factory);
    setIsModalOpen(true);
  };

  const handleDelete = (factory, e) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this factory?")) {
      deleteMutation.mutate(factory.id);
    }
  };

  const handleAdd = () => {
    setEditingFactory(null);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-10 bg-white bg-opacity-20 rounded-lg animate-pulse mb-2 w-48"></div>
            <div className="h-6 bg-white bg-opacity-10 rounded-lg animate-pulse w-64"></div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-4 grid-item">
              <div className="h-32 bg-white bg-opacity-10 rounded-xl mb-3 animate-pulse"></div>
              <div className="h-6 bg-white bg-opacity-10 rounded mb-2 animate-pulse"></div>
              <div className="h-4 bg-white bg-opacity-10 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Factory Management</h1>
          <p className="text-white/80 text-lg">Manage your industrial facilities</p>
        </div>
        <button
          onClick={handleAdd}
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Factory
        </button>
      </div>

      {factories.length === 0 ? (
        <div className="text-center py-20">
          <div className="glass-card rounded-2xl p-12 inline-block">
            <h3 className="text-2xl font-semibold text-white mb-4">No factories yet</h3>
            <p className="text-white/70 mb-6">Get started by adding your first factory</p>
            <button
              onClick={handleAdd}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200"
            >
              <Plus className="mr-2 h-5 w-5" />
              Add Factory
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {factories.map((factory) => (
            <div
              key={factory.id}
              className="glass-card rounded-2xl p-4 hover-lift cursor-pointer grid-item"
              onClick={() => handleFactoryClick(factory)}
            >
              <div className="h-32 bg-gray-300 rounded-xl mb-3 overflow-hidden">
                {factory.image_url ? (
                  <img
                    src={factory.image_url}
                    alt={factory.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">
                      {factory.name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm truncate mb-1">
                    {factory.name}
                  </h3>
                  <p className="text-white/60 text-xs">Industrial Facility</p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleEdit(factory, e)}
                    className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                  >
                    <Edit className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => handleDelete(factory, e)}
                    className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FactoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        factory={editingFactory}
      />
    </div>
  );
}