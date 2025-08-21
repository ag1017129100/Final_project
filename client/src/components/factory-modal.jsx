import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Upload } from "lucide-react";
import { factoryApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertFactorySchema } from "../../../shared/schema.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function FactoryModal({ isOpen, onClose, factory }) {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const form = useForm({
    resolver: zodResolver(insertFactorySchema),
    defaultValues: {
      name: factory?.name || "",
      image_url: factory?.image_url || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: ({ data, image }) => factoryApi.create(data, image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/factories"] });
      toast({ title: "Factory created successfully" });
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to create factory", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data, image }) => factoryApi.update(id, data, image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/factories"] });
      toast({ title: "Factory updated successfully" });
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to update factory", variant: "destructive" });
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleClose = () => {
    form.reset();
    setSelectedFile(null);
    setPreviewUrl(null);
    onClose();
  };

  const onSubmit = (data) => {
    if (factory) {
      updateMutation.mutate({ id: factory.id, data, image: selectedFile || undefined });
    } else {
      createMutation.mutate({ data, image: selectedFile || undefined });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card border-white border-opacity-20 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-bold">
            {factory ? "Edit Factory" : "Add Factory"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white text-sm font-medium">Factory Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter factory name"
                      className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <div>
              <label className="block text-white text-sm font-medium mb-2">Factory Image</label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="bg-white bg-opacity-10 border-2 border-dashed border-white border-opacity-20 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
                  {previewUrl || factory?.image_url ? (
                    <div className="space-y-2">
                      <img
                        src={previewUrl || factory?.image_url}
                        alt="Preview"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <p className="text-blue-200 text-sm">Click to change image</p>
                    </div>
                  ) : (
                    <div>
                      <Upload className="text-blue-300 mx-auto mb-2" size={32} />
                      <p className="text-blue-200">Click to upload or drag and drop</p>
                      <p className="text-blue-300 text-sm mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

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
                {isPending ? "Saving..." : (factory ? "Update" : "Create")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}