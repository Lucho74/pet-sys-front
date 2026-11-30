import { useState } from 'react';
import { MoreHorizontal, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import { errorMessage } from '../../utils/errors';
import { matchesSearch } from '../../utils/search';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { FormField } from '../common/FormField';
import { TABLE_ACTION_WIDTH, TABLE_CARD_CLASSES, TABLE_CELL_CLASSES, TABLE_HEAD_CLASSES, TABLE_HEADER_ROW_CLASSES, TABLE_ROW_CLASSES } from '../common/listStyles';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SearchInput } from '@/components/common/SearchInput';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface CatalogItem {
  id: number;
  name: string;
}

interface CatalogTableProps<T extends CatalogItem> {
  title: string;
  itemLabel: string;
  deleteWarning: string;
  items: T[] | null;
  error: string;
  selectedId?: number | null;
  onSelect?: (id: number) => void;
  onCreate: (name: string) => Promise<void>;
  onRename: (id: number, name: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function CatalogTable<T extends CatalogItem>({
  title,
  itemLabel,
  deleteWarning,
  items,
  error,
  selectedId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: CatalogTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sortDesc, setSortDesc] = useState(false);
  const [editing, setEditing] = useState<{ id: number | null; name: string } | null>(null);
  const [nameError, setNameError] = useState('');
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const visibleItems = (items ?? [])
    .filter((item) => matchesSearch(item.name, search.trim()))
    .toSorted((a, b) => (sortDesc ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)));
  const emptyMessage = error || (items ? 'No hay resultados.' : '');

  const openEditor = (id: number | null, name: string) => {
    setEditing({ id, name });
    setNameError('');
  };

  const handleSave = async () => {
    if (!editing) return;
    const name = editing.name.trim();
    if (!name) return setNameError('El nombre es obligatorio.');
    if (name.length > 50) return setNameError('El nombre no puede superar los 50 caracteres.');

    setIsSaving(true);
    try {
      if (editing.id === null) {
        await onCreate(name);
        setSearch('');
      } else {
        await onRename(editing.id, name);
      }
      setEditing(null);
    } catch (error) {
      setNameError(errorMessage(error, `No se pudo guardar la ${itemLabel}.`));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setToDelete(null);
    setDeletingId(toDelete.id);
    try {
      await onDelete(toDelete.id);
    } catch (error) {
      toast.error(errorMessage(error, `No se pudo borrar la ${itemLabel}.`));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[18px] font-semibold text-[#27374D]">{title}</h2>
        <Button size="sm" className="ml-auto" disabled={!items || deletingId !== null} onClick={() => openEditor(null, '')}>
          <Plus /> Nueva {itemLabel}
        </Button>
      </div>

      <SearchInput
        aria-label={`Buscar en ${title}`}
        placeholder="Buscar por nombre..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className={TABLE_CARD_CLASSES}>
        <Table className="table-fixed">
          <TableHeader>
            <TableRow className={TABLE_HEADER_ROW_CLASSES}>
              <TableHead className={TABLE_HEAD_CLASSES}>
                <button
                  type="button"
                  onClick={() => setSortDesc(!sortDesc)}
                  className="cursor-pointer uppercase hover:text-white"
                >
                  Nombre {sortDesc ? '↓' : '↑'}
                </button>
              </TableHead>
              <TableHead style={{ width: TABLE_ACTION_WIDTH }} />
            </TableRow>
          </TableHeader>

          <TableBody>
            {!items && !error && (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-[#526D82]">
                  <div className="flex items-center justify-center gap-2">
                    <Spinner /> Cargando...
                  </div>
                </TableCell>
              </TableRow>
            )}
            {visibleItems.map((item) => (
              <TableRow
                key={item.id}
                onClick={() => item.id !== deletingId && onSelect?.(item.id)}
                className={`${TABLE_ROW_CLASSES} text-[#27374D] ${onSelect ? 'cursor-pointer' : ''} ${item.id === selectedId ? 'bg-[#DDE6ED] font-semibold' : ''} ${item.id === deletingId ? 'opacity-50' : ''}`}
              >
                <TableCell className={TABLE_CELL_CLASSES}>
                  {onSelect ? (
                    <button type="button" className="cursor-pointer text-left">
                      {item.name}
                    </button>
                  ) : (
                    item.name
                  )}
                </TableCell>
                <TableCell className="px-5 text-right" onClick={(event) => event.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label="Acciones" disabled={deletingId !== null}>
                        {item.id === deletingId ? <Spinner /> : <MoreHorizontal />}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditor(item.id, item.name)}>Renombrar</DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onClick={() => setToDelete(item)}>
                        Borrar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {visibleItems.length === 0 && emptyMessage && (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center text-[#526D82]">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && !isSaving && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? `Renombrar ${itemLabel}` : `Nueva ${itemLabel}`}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSave();
            }}
            className="flex flex-col gap-4"
          >
            <FormField
              label="Nombre"
              value={editing?.name ?? ''}
              onChange={(name) => {
                setEditing((current) => current && { ...current, name });
                setNameError('');
              }}
              error={nameError}
              maxLength={50}
              disabled={isSaving}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)} disabled={isSaving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Spinner /> Guardando...
                  </>
                ) : (
                  'Guardar'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {toDelete && (
        <ConfirmDialog
          title={`Borrar ${itemLabel}`}
          description={`¿Confirmás que querés borrar "${toDelete.name}"? ${deleteWarning}`}
          confirmLabel="Borrar"
          confirmVariant="destructive"
          onClose={() => setToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
