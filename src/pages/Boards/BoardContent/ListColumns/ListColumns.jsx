// tạo cấu trúc "rfce"
import Box from '@mui/material/Box'
import Column from './Column/Column'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import NoteAddIcon from '@mui/icons-material/NoteAdd'
import ViewWeekOutlinedIcon from '@mui/icons-material/ViewWeekOutlined'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import TextField from '@mui/material/TextField'
import CloseIcon from '@mui/icons-material/Close'
import { toast } from 'react-toastify'
import { createNewColumnAPI } from '~/apis'
import cloneDeep from 'lodash/cloneDeep'
import { generatePlaceholderCard } from '~/utils/formatter'
import { updateCurrentActiveBoard, selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { useDispatch, useSelector } from 'react-redux'
import { emitBoardUpdate, BOARD_ACTION_TYPES } from '~/sockets/boardSocketClient'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'

function ListColumns({ columns = [] }) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)
  const currentUser = useSelector(selectCurrentUser)

  const [openNewColumnForm, setOpenNewColumnForm] = useState(false)
  const toggleOpenNewColumnForm = () => setOpenNewColumnForm(!openNewColumnForm)

  const [newColumnTitle, setNewColumnTitle] = useState('')
  const addNewColumn = async () => {
    if (!newColumnTitle.trim()) {
      toast.error(t('board.columnTitleRequired'))
      return
    }

    if (newColumnTitle.trim().length < 3) {
      toast.error(t('board.columnTitleMinLength'))
      return
    }

    const newColumnData = { title: newColumnTitle.trim() }
    try {
      const createdColumn = await createNewColumnAPI({ ...newColumnData, boardId: board._id })
      const placeholderCard = generatePlaceholderCard(createdColumn)
      createdColumn.cards = [placeholderCard]
      createdColumn.cardOrderIds = [placeholderCard._id]
      const newBoard = cloneDeep(board)
      newBoard.columns.push(createdColumn)
      newBoard.columnOrderIds.push(createdColumn._id)
      dispatch(updateCurrentActiveBoard(newBoard))

      // Gửi sự kiện realtime tới các client khác
      emitBoardUpdate({
        boardId: board._id,
        actionType: BOARD_ACTION_TYPES.CREATE_COLUMN,
        payload: createdColumn,
        currentUser
      })

      toggleOpenNewColumnForm()
      setNewColumnTitle('')
    } catch (_error) {
      // authorizedAxios interceptor already displays error toasts for API errors, preventing duplicate notifications
    }
  }

  /*
    SorttableContext yêu cầu items là 1 mảng dạng ['id-01', 'id-02'] chứ không phải [{id: 'id-1'}, {id: 'id-2'}]
    nếu không đúng vẫn kéo thả được nhưng không có animation
  */
  return (
    <SortableContext items={(columns || []).map(c => c._id)} strategy={horizontalListSortingStrategy}>
      <Box sx={{
        bgcolor: 'inherit',
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        overflowX: 'auto',
        overflowY: 'hidden',
        px: { xs: 1.5, sm: 0 },
        scrollSnapType: { xs: 'x proximity', sm: 'none' },
        scrollPaddingLeft: { xs: '12px', sm: 0 },
        WebkitOverflowScrolling: 'touch',
        overscrollBehaviorX: 'contain',
        // thanh scroll thẳng với list card
        '&::-webkit-scrollbar-track': { m: 2 }
      }}>
        {/* Empty state: board chưa có cột nào - hướng dẫn tạo cột đầu tiên ngay giữa màn hình */}
        {(columns || []).length === 0 && !openNewColumnForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.15 }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1,
              pointerEvents: 'none'
            }}
          >
            <Box sx={{
              pointerEvents: 'auto',
              textAlign: 'center',
              bgcolor: 'rgba(0, 0, 0, 0.35)',
              backdropFilter: 'blur(6px)',
              border: '1px dashed rgba(255, 255, 255, 0.4)',
              borderRadius: '5px',
              p: { xs: 3, md: 4 },
              maxWidth: 400
            }}>
              <ViewWeekOutlinedIcon sx={{ fontSize: 48, color: 'rgba(255, 255, 255, 0.9)', mb: 1 }} />
              <Typography sx={{ color: 'white', fontWeight: 700, fontSize: '1.1rem', mb: 0.5 }}>
                {t('board.emptyColumnsTitle')}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 2.5 }}>
                {t('board.emptyColumnsHint')}
              </Typography>
              <Button
                data-tour="empty-add-column-btn"
                startIcon={<NoteAddIcon />}
                onClick={toggleOpenNewColumnForm}
                sx={{
                  bgcolor: 'white',
                  color: '#0747a6',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 3,
                  py: 1,
                  borderRadius: '5px',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.85)' }
                }}
              >
                {t('board.addNewColumn')}
              </Button>
            </Box>
          </motion.div>
        )}

        {(columns || []).map(column => <Column key={column._id} column={column} />)}

        {/* add new column */}
        {!openNewColumnForm
          ? <Box data-tour="add-column-btn" onClick={toggleOpenNewColumnForm} sx={{
            minWidth: { xs: '268px', sm: '250px' },
            maxWidth: { xs: '268px', sm: '250px' },
            mx: { xs: 0, sm: 2 },
            mr: { xs: 1.5, sm: 2 },
            scrollSnapAlign: { xs: 'center', sm: 'none' },
            borderRadius: { xs: '12px', sm: '6px' },
            height: 'fit-content',
            bgcolor: 'rgba(0, 0, 0, 0.32)',
            backdropFilter: 'blur(4px)',
            border: '1px solid rgba(255, 255, 255, 0.35)'
          }}>
            <Button
              startIcon={<NoteAddIcon />}
              sx={{
                color: 'white',
                width: '100%',
                minHeight: { xs: 46, sm: 'auto' },
                justifyContent: 'flex-start',
                pl: 2.5,
                py: 1
              }}
            >
              {t('board.addNewColumn')}
            </Button>
          </Box>
          : <Box sx={{
            minWidth: { xs: '268px', sm: '250px' },
            maxWidth: { xs: '268px', sm: '250px' },
            mx: { xs: 0, sm: 2 },
            mr: { xs: 1.5, sm: 2 },
            scrollSnapAlign: { xs: 'center', sm: 'none' },
            p: 1.25,
            borderRadius: { xs: '12px', sm: '6px' },
            height: 'fit-content',
            bgcolor: '#ffffff3d',
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }}>
            <TextField
              label={t('board.enterColumnTitle')}
              type="text"
              size='small'
              variant='outlined'
              autoFocus
              // thay đổi value
              value={newColumnTitle}
              onChange={(e) => setNewColumnTitle(e.target.value)}
              sx={{
                '& label': { color: 'white' },
                '& input': { color: 'white' },
                '& label.Mui-focused': { color: 'white' },
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'white' },
                  '&:hover fieldset': { borderColor: 'white' },
                  '&.Mui-focused fieldset': { borderColor: 'white' }
                }
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                className='interceptor-loading'
                onClick={addNewColumn}
                variant='contained' color='success' size='small'
                sx={{
                  boxShadow: 'none',
                  border: '0.5px solid',
                  borderColor: (theme) => theme.palette.success.main,
                  '&:hover': { bgcolor: (theme) => theme.palette.success.main }
                }}
              >{t('board.addColumn')}</Button>
              <IconButton
                size="small"
                aria-label={t('common.close')}
                onClick={toggleOpenNewColumnForm}
                sx={{
                  color: 'white',
                  '&:hover': { color: (theme) => theme.palette.warning.light }
                }}
              >
                <CloseIcon fontSize='small' />
              </IconButton>
            </Box>
          </Box>
        }

      </Box>
    </SortableContext>
  )
}

export default ListColumns
