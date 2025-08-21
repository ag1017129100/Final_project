import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { shopApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertShopSchema } from "../../../shared/schema.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ShopModal({ isOpen, onClose, shop, factoryId }) {
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertShopSchema),
    defaultValues: {
      name: shop?.name || "",
      factory_id: factoryId,
    },
  });

  const createMutation = useMutation({
    mutationFn: shopApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/factories", factoryId.toString(), "shops"] });
      toast({ title: "Shop created successfully" });
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to create shop", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => shopApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/factories", factoryId.toString(), "shops"] });
      toast({ title: "Shop updated successfully" });
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to update shop", variant: "destructive" });
    },
  });

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const onSubmit = (data) => {
    if (shop) {
      updateMutation.mutate({ id: shop.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card border-white border-opacity-20 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-bold">
            {shop ? "Edit Shop" : "Add Shop"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white text-sm font-medium">Shop Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter shop name"
                      className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1 border-white border-opacity-20 text-white hover:bg-white hover:bg-opacity-10"
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                disabled={isPending}
              >
                {isPending ? "Saving..." : (shop ? "Update" : "Create")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}