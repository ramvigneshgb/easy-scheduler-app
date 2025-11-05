"use client"; 

import React, { useState } from "react";
import Calendar from 'react-calendar'; 
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CalendarPage() {
  const [date, setDate] = useState(new Date()); 
  const [isOpen, setIsOpen] = useState(false); 
  const [reminderText, setReminderText] = useState(""); 

  const onDayClick = (clickedDate) => {
    setDate(clickedDate); 
    setIsOpen(true); 
  };

  const handleSaveReminder = () => {
    console.log(`Reminder for ${date.toDateString()}: ${reminderText}`);
    setIsOpen(false);
    setReminderText(""); 
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {/* This is now the *only* part of the page.
        It's in the dot-background container, which fills the 'main' scrolling area.
      */}
      <div className="w-full h-full page-with-dots">
        <div className="w-full max-w-4xl mx-auto px-4 pt-8">
          <Calendar
            onChange={setDate}
            value={date}
            onClickDay={onDayClick}
            className="text-white bg-neutral-900 border-neutral-800"
          />
        </div>
      </div>

      {/* The Modal (Dialog) Pop-up stays the same */}
      <DialogContent 
        className="bg-neutral-900 border-neutral-800 text-white
        data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
      >
        <DialogHeader>
          <DialogTitle>Add Reminder</DialogTitle>
          <DialogDescription>
            Set a reminder for: {date.toDateString()}
          </DialogDescription>
        </DialogHeader>
        
        <Input
          type="text"
          placeholder="e.g., Dinner at 8 PM"
          className="bg-neutral-800 border-neutral-700 text-white"
          value={reminderText}
          onChange={(e) => setReminderText(e.target.value)}
        />
        
        <DialogFooter>
          <Button S
            onClick={handleSaveReminder}
            className="bg-white text-black hover:bg-neutral-300"
          >
            Save Reminder
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}