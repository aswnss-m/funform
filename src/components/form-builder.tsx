"use client";

import { useState } from "react";
import { Plus, Trash2, Send, BarChart3, Settings as SettingsIcon, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addFormField, deleteFormField, updateForm } from "@/app/actions/form";

interface FormBuilderProps {
  form: any; // Using any for simplicity in MVP, should be properly typed
}

export function FormBuilder({ form }: FormBuilderProps) {
  const [isAddingField, setIsAddingField] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState("text");

  // Settings state
  const [formTitle, setFormTitle] = useState(form.title);
  const [formDescription, setFormDescription] = useState(form.description || "");
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const handleAddField = async () => {
    if (!newFieldLabel) return;
    await addFormField(form.id, newFieldLabel, newFieldType);
    setNewFieldLabel("");
    setIsAddingField(false);
  };

  const handleUpdateSettings = async () => {
    setIsSavingSettings(true);
    await updateForm(form.id, formTitle, formDescription);
    setIsSavingSettings(false);
  };

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-8 border-foreground pb-8">
        <div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-2 uppercase">{form.title}</h1>
          <p className="text-muted-foreground font-bold tracking-widest uppercase">{form.description || "NO DESCRIPTION PROVIDED"}</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="border-4 h-14 font-black" onClick={() => window.open(`/f/${form.id}`, "_blank")}>
            <Send className="mr-2 h-5 w-5 stroke-[3]" /> PREVIEW
          </Button>
        </div>
      </header>

      <Tabs defaultValue="build" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-12">
          <TabsTrigger value="build">01. BUILD</TabsTrigger>
          <TabsTrigger value="submissions">02. SUBMISSIONS ({form.submissions.length})</TabsTrigger>
          <TabsTrigger value="settings">03. SETTINGS</TabsTrigger>
        </TabsList>

        <TabsContent value="build" className="space-y-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-black">FORM FIELDS</h2>
            <Dialog open={isAddingField} onOpenChange={setIsAddingField}>
              <DialogTrigger asChild>
                <Button className="border-4 h-14 font-black">
                  <Plus className="mr-2 h-5 w-5 stroke-[3]" /> ADD FIELD
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>ADD NEW FIELD</DialogTitle>
                  <DialogDescription>
                    DEFINE THE DATA YOU WANT TO COLLECT.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-6">
                  <div className="space-y-2">
                    <Label htmlFor="label" className="font-black">FIELD LABEL</Label>
                    <Input
                      id="label"
                      placeholder="E.G. WHAT IS YOUR FAVORITE FOOD?"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                      className="border-4 h-12 font-bold uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type" className="font-black">FIELD TYPE</Label>
                    <Select value={newFieldType} onValueChange={setNewFieldType}>
                      <SelectTrigger className="border-4">
                        <SelectValue placeholder="SELECT TYPE" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">TEXT</SelectItem>
                        <SelectItem value="email">EMAIL</SelectItem>
                        <SelectItem value="phone">PHONE</SelectItem>
                        <SelectItem value="number">NUMBER</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddField} className="w-full h-14 font-black border-4">
                    SAVE FIELD
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {form.fields.map((field: any, index: number) => (
              <Card key={field.id} className="group border-4 border-foreground hover:bg-muted/50 transition-colors">
                <CardContent className="p-6 flex justify-between items-center">
                  <div className="flex items-center gap-6">
                    <span className="text-4xl font-black opacity-20">{(index + 1).toString().padStart(2, "0")}</span>
                    <div>
                      <p className="text-xl font-black">{field.label}</p>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{field.type} FIELD</p>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="border-2 h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteFormField(field.id, form.id)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="submissions">
          {form.submissions.length === 0 ? (
            <div className="text-center py-24 border-4 border-dashed border-muted">
              <p className="text-xl font-bold text-muted-foreground">NO SUBMISSIONS YET.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {form.submissions.map((submission: any, index: number) => (
                <Card key={submission.id} className="border-4">
                  <CardHeader>
                    <CardTitle className="flex justify-between">
                      <span>SUBMISSION #{(form.submissions.length - index).toString().padStart(3, "0")}</span>
                      <span className="text-sm font-bold opacity-50">{new Date(submission.createdAt).toLocaleString()}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    {submission.answers.map((answer: any) => (
                      <div key={answer.id} className="border-l-4 border-foreground pl-4 py-1">
                        <p className="text-xs font-black opacity-50 mb-1">{answer.field.label}</p>
                        <p className="font-bold">{answer.value}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings">
          <Card className="border-4">
            <CardHeader>
              <CardTitle>FORM SETTINGS</CardTitle>
              <CardDescription>UPDATE YOUR FORM DETAILS</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <Label htmlFor="form-title" className="font-black text-lg">FORM TITLE</Label>
                <Input
                  id="form-title"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="border-4 h-14 text-xl font-black uppercase"
                />
              </div>
              <div className="space-y-4">
                <Label htmlFor="form-desc" className="font-black text-lg">DESCRIPTION</Label>
                <Textarea
                  id="form-desc"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="border-4 text-lg font-bold uppercase"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleUpdateSettings} 
                className="w-full h-16 text-xl font-black border-4"
                disabled={isSavingSettings}
              >
                <Save className="mr-2 h-6 w-6 stroke-[3]" />
                {isSavingSettings ? "SAVING..." : "SAVE SETTINGS"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
