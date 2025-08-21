import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Plus, Edit, Trash2, ArrowLeft } from "lucide-react";
import { shopApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ShopModal from "@/components/shop-modal";

export default function ShopsPage() {
  const { factoryId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShop, setEditingShop] = useState(null);

  const { data: shops = [], isLoading } = useQuery({
    queryKey: ["/api/factories", factoryId, "shops"],
    queryFn: () => shopApi.getByFactory(Number(factoryId)),
    enabled: !!factoryId,
  });

  const deleteMutation = useMutation({
    mutationFn: shopApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/factories", factoryId, "shops"] });
      toast({ title: "Shop deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete shop", variant: "destructive" });
    },
  });

  const handleShopClick = (shop) => {
    setLocation(`/factories/${factoryId}/shops/${shop.id}/machines`);
  };

  const handleEdit = (shop, e) => {
    e.stopPropagation();
    setEditingShop(shop);
    setIsModalOpen(true);
  };

  const handleDelete = (shop, e) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this shop?")) {
      deleteMutation.mutate(shop.id);
    }
  };

  const handleAdd = () => {
    setEditingShop(null);
    setIsModalOpen(true);
  };

  const handleBack = () => {
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-white bg-opacity-20 rounded-lg animate-pulse"></div>
            <div>
              <div className="h-8 bg-white bg-opacity-20 rounded-lg animate-pulse mb-2 w-40"></div>
              <div className="h-5 bg-white bg-opacity-10 rounded-lg animate-pulse w-48"></div>
            </div>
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
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Shop Management</h1>
            <p className="text-white/80 text-lg">Manage shops in Factory {factoryId}</p>
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Shop
        </button>
      </div>

      {shops.length === 0 ? (
        <div className="text-center py-20">
          <div className="glass-card rounded-2xl p-12 inline-block">
            <h3 className="text-2xl font-semibold text-white mb-4">No shops yet</h3>
            <p className="text-white/70 mb-6">Get started by adding your first shop</p>
            <button
              onClick={handleAdd}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200"
            >
              <Plus className="mr-2 h-5 w-5" />
              Add Shop
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shops.map((shop) => (
            <div
              key={shop.id}
              className="glass-card rounded-2xl p-6 hover-lift cursor-pointer grid-item group"
              onClick={() => handleShopClick(shop)}
            >
              <div className="h-40 bg-gradient-to-br from-green-400 to-green-600 rounded-xl mb-4 flex items-center justify-center">
                <span className="text-white text-4xl font-bold">
                  {shop.name.charAt(0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-lg truncate mb-1">
                    {shop.name}
                  </h3>
                  <p className="text-white/60 text-sm">Production Shop</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleEdit(shop, e)}
                    className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => handleDelete(shop, e)}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ShopModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        shop={editingShop}
        factoryId={Number(factoryId)}
      />
    </div>
  );
}