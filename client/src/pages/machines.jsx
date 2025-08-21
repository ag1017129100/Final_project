import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Plus, Edit, Trash2, ArrowLeft, Activity } from "lucide-react";
import { machineApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import MachineModal from "@/components/machine-modal";

export default function MachinesPage() {
  const { factoryId, shopId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMachine, setEditingMachine] = useState(null);

  const { data: machines = [], isLoading } = useQuery({
    queryKey: ["/api/shops", shopId, "machines"],
    queryFn: () => machineApi.getByShop(Number(shopId)),
    enabled: !!shopId,
  });

  const deleteMutation = useMutation({
    mutationFn: machineApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shops", shopId, "machines"] });
      toast({ title: "Machine deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete machine", variant: "destructive" });
    },
  });

  const handleEdit = (machine, e) => {
    e.stopPropagation();
    setEditingMachine(machine);
    setIsModalOpen(true);
  };

  const handleDelete = (machine, e) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this machine?")) {
      deleteMutation.mutate(machine.id);
    }
  };

  const handleAdd = () => {
    setEditingMachine(null);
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-6 grid-item">
              <div className="h-40 bg-white bg-opacity-10 rounded-xl mb-4 animate-pulse"></div>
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
          <button
            onClick={() => setLocation(`/factories/${factoryId}/shops`)}
            className="flex items-center space-x-2 text-blue-300 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shops</span>
          </button>
          <h2 className="text-4xl font-bold text-white mb-2">Machines</h2>
          <p className="text-blue-200">Equipment in selected shop</p>
        </div>
        <button
          onClick={handleAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center space-x-2 transition-all duration-300 hover-lift"
        >
          <Plus className="w-5 h-5" />
          <span>Add Machine</span>
        </button>
      </div>

      {machines.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-24 h-24 bg-white bg-opacity-10 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Plus className="w-12 h-12 text-blue-300" />
          </div>
          <h3 className="text-white text-xl font-semibold mb-2">No Machines Yet</h3>
          <p className="text-blue-200 mb-4">Create your first machine to get started</p>
          <button
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Add Machine
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {machines.map((machine) => (
            <div
              key={machine.id}
              className="glass-card rounded-2xl p-6 hover-lift cursor-pointer grid-item group"
            >
              <div className="h-40 bg-gray-300 rounded-xl mb-4 overflow-hidden">
                {machine.image_url ? (
                  <img
                    src={machine.image_url}
                    alt={machine.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                    <Activity className="h-12 w-12 text-white" />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-semibold text-lg truncate">
                    {machine.name}
                  </h3>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => handleEdit(machine, e)}
                      className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(machine, e)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                {machine.ip_address && (
                  <div className="text-blue-300 text-sm">
                    IP: {machine.ip_address}
                  </div>
                )}
                
                {(machine.rack || machine.slot) && (
                  <div className="text-white/60 text-sm">
                    {machine.rack && `Rack: ${machine.rack}`}
                    {machine.rack && machine.slot && " | "}
                    {machine.slot && `Slot: ${machine.slot}`}
                  </div>
                )}
                
                {machine.parameters && machine.parameters.length > 0 && (
                  <div className="text-white/60 text-sm">
                    Parameters: {machine.parameters.length}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <MachineModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        machine={editingMachine}
        factoryId={Number(factoryId)}
        shopId={Number(shopId)}
      />
    </div>
  );
}