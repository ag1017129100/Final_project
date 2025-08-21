import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Upload } from "lucide-react";
import { machineApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertMachineSchema } from "../../../shared/schema.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MachineModal({ isOpen, onClose, machine, factoryId, shopId }) {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [parameters, setParameters] = useState(
    machine?.parameters || [{ name: "", dbCode: "", type: "INTEGER" }]
  );

  const form = useForm({
    resolver: zodResolver(insertMachineSchema),
    defaultValues: {
      name: machine?.name || "",
      shop_id: shopId,
      ip_address: machine?.ip_address || "",
      rack: machine?.rack || "",
      slot: machine?.slot || "",
      parameters: machine?.parameters || [],
    },
  });

  const createMutation = useMutation({
    mutationFn: ({ data, image }) => machineApi.create(factoryId, data, image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shops", shopId.toString(), "machines"] });
      toast({ title: "Machine created successfully" });
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to create machine", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data, image }) => machineApi.update(id, data, image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shops", shopId.toString(), "machines"] });
      toast({ title: "Machine updated successfully" });
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to update machine", variant: "destructive" });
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
    setParameters([{ name: "", dbCode: "", type: "INTEGER" }]);
    onClose();
  };

  const addParameter = () => {
    setParameters([...parameters, { name: "", dbCode: "", type: "INTEGER" }]);
  };

  const removeParameter = (index) => {
    if (parameters.length > 1) {
      setParameters(parameters.filter((_, i) => i !== index));
    }
  };

  const updateParameter = (index, field, value) => {
    const updated = [...parameters];
    updated[index] = { ...updated[index], [field]: value };
    setParameters(updated);
  };

  const onSubmit = (data) => {
    const validParameters = parameters.filter(p => p.name && p.dbCode && p.type);
    const submitData = { ...data, parameters: validParameters };

    if (machine) {
      updateMutation.mutate({ id: machine.id, data: submitData, image: selectedFile || undefined });
    } else {
      createMutation.mutate({ data: submitData, image: selectedFile || undefined });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card border-white border-opacity-20 max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-bold">
            {machine ? "Edit Machine" : "Add Machine"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white text-sm font-medium">Machine Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter machine name"
                        className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ip_address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white text-sm font-medium">IP Address</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="192.168.1.100"
                        className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="rack"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white text-sm font-medium">Rack</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Rack number"
                        className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slot"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white text-sm font-medium">Slot</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Slot number"
                        className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">Machine Image</label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="bg-white bg-opacity-10 border-2 border-dashed border-white border-opacity-20 rounded-xl p-4 text-center hover:border-blue-400 transition-colors">
                  {previewUrl || machine?.image_url ? (
                    <div className="space-y-2">
                      <img
                        src={previewUrl || machine?.image_url}
                        alt="Preview"
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <p className="text-blue-200 text-sm">Click to change image</p>
                    </div>
                  ) : (
                    <div>
                      <Upload className="text-blue-300 mx-auto mb-2" size={24} />
                      <p className="text-blue-200 text-sm">Click to upload image</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="text-white text-sm font-medium">Parameters</label>
                <Button
                  type="button"
                  onClick={addParameter}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Parameter
                </Button>
              </div>
              
              <div className="space-y-4 max-h-60 overflow-y-auto">
                {parameters.map((param, index) => (
                  <div key={index} className="bg-white bg-opacity-5 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white text-sm">Parameter {index + 1}</span>
                      {parameters.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => removeParameter(index)}
                          size="sm"
                          variant="outline"
                          className="border-red-400 text-red-400 hover:bg-red-500 hover:text-white h-6 w-6 p-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Input
                        placeholder="Parameter name"
                        value={param.name}
                        onChange={(e) => updateParameter(index, "name", e.target.value)}
                        className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                      />
                      <Input
                        placeholder="DB Code"
                        value={param.dbCode}
                        onChange={(e) => updateParameter(index, "dbCode", e.target.value)}
                        className="bg-white bg-opacity-10 border-white border-opacity-20 text-white placeholder-blue-200 focus:border-blue-400"
                      />
                      <Select
                        value={param.type}
                        onValueChange={(value) => updateParameter(index, "type", value)}
                      >
                        <SelectTrigger className="bg-white bg-opacity-10 border-white border-opacity-20 text-white focus:border-blue-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="INTEGER">INTEGER</SelectItem>
                          <SelectItem value="REAL">REAL</SelectItem>
                          <SelectItem value="TEXT">TEXT</SelectItem>
                          <SelectItem value="BOOLEAN">BOOLEAN</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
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
                {isPending ? "Saving..." : (machine ? "Update" : "Create")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}