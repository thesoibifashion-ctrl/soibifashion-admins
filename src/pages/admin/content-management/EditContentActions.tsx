
"use client";

import { useState } from "react";
import { Loader2, MoreHorizontal } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import ConfirmationModal from "@/components/shared/modals/ActionsModal";
import { apiDelete, apiUpdate } from "@/api/mutation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { statusType } from "@/types/status";
import { toast } from "sonner";

interface EditContentActions {
  contentId: string;
  status?: statusType;
}

const EditContentActions = ({ contentId }: EditContentActions) => {
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [sortOrderOpen, setSortOrderOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState("");

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate: deleteProject, isPending } = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/admin/blog/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blog"] });
      navigate(`/content-management`);
    },
  });

  function updateProject(payload: Record<string, any>) {
    return apiUpdate(`/api/admin/blog/${contentId}`, payload);
  }

  const { mutate: editProject, isPending: editLoading } = useMutation({
    mutationFn: updateProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blog"] });
      setArchiveOpen(false);
      setSortOrderOpen(false);
      toast.success("Content updated successfully");
    },
    onError: () => {
      toast.error("Failed to edit post");
    },
  });

  const handleStatusUpdate = (status: statusType) => {
    editProject({ status });
  };

  const handleSortOrderUpdate = () => {
    const value = Number(sortOrder);

    if (
      sortOrder.trim() === "" ||
      !Number.isInteger(value) ||
      value < 0
    ) {
      toast.error("Please enter a valid sort order");
      return;
    }

    editProject({ sortOrder: value });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            onClick={(e) => e.stopPropagation()}
            className="rounded-full p-2 hover:bg-[#F5F5F5]"
          >
            {editLoading || isPending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <MoreHorizontal className="h-5 w-5" />
            )}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem onClick={() => handleStatusUpdate("published")}>
            Publish
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => handleStatusUpdate("draft")}>
            Save as Draft
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => {
              setSortOrder("");
              setSortOrderOpen(true);
            }}
          >
             Sort Order
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-red-600"
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={sortOrderOpen} onOpenChange={setSortOrderOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Update Sort Order</DialogTitle>
            <DialogDescription>
              Enter the position you want this blog post to appear in.
              Posts with lower numbers will appear first.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-3">
            <label
              htmlFor="sortOrder"
              className="text-sm font-medium text-gray-700"
            >
              Sort Order
            </label>

            <Input
              id="sortOrder"
              type="number"
              min="0"
              step="1"
              placeholder="Enter sort order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSortOrderOpen(false)}
              disabled={editLoading}
            >
              Cancel
            </Button>

            <Button
              type="button"
              onClick={handleSortOrderUpdate}
              disabled={editLoading}
              className="bg-[#29251f] hover:bg-[#403a32]"
            >
              {editLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive Blog?"
        description="Archiving will hide this blog from your website. Are you sure you want to archive this blog?"
        confirmText="Yes, Archive"
        confirmButtonClassName="bg-[#186D0F]"
        onConfirm={() => {
          handleStatusUpdate("archived");
        }}
      />

      <ConfirmationModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Blog?"
        description="Are you sure you want to delete this blog? This action cannot be undone."
        confirmText="Yes, Delete"
        confirmButtonClassName="bg-[#DE0D0D]"
        onConfirm={() => {
          deleteProject(contentId);
          setDeleteOpen(false);
        }}
      />
    </>
  );
};

export default EditContentActions;
