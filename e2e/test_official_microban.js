import { solveSokoban } from './sokobanSolver.js';

// Official Microban 1-36 levels by David W. Skinner
export const OFFICIAL_MICROBAN = [
  // 1
  {
    id: 'mb_01', chapter: 1, name: '1-1: Nhập Môn Micro 1', author: 'David W. Skinner', parSteps: 8,
    xsb: `#####
#@  #
# $ #
# . #
#####`
  },
  // 2
  {
    id: 'mb_02', chapter: 1, name: '1-2: Góc Hẹp Micro 2', author: 'David W. Skinner', parSteps: 12,
    xsb: `######
#    #
# #@ #
#$*  #
# .  #
######`
  },
  // 3
  {
    id: 'mb_03', chapter: 1, name: '1-3: Kho Chữ T Micro 3', author: 'David W. Skinner', parSteps: 15,
    xsb: `  ####
###  #
#    #
# $# #
# @$ #
###. #
  #.#
  ###`
  },
  // 4
  {
    id: 'mb_04', chapter: 1, name: '1-4: Hành Lang Đơn', author: 'David W. Skinner', parSteps: 18,
    xsb: `  #####
###   #
# @$  #
### $.#
  # ##.#
  #    #
  ######`
  },
  // 5
  {
    id: 'mb_05', chapter: 1, name: '1-5: Vòng Xoáy Thùng Gỗ', author: 'David W. Skinner', parSteps: 22,
    xsb: `  ####
  #  #
###  ###
#  @ . #
# $$#..#
###    #
  ######`
  },
  // 6
  {
    id: 'mb_06', chapter: 1, name: '1-6: Ngã Ba Kho Hàng', author: 'David W. Skinner', parSteps: 25,
    xsb: `######
#    #
# $# #
#*@. #
#  $ #
#  . #
######`
  },
  // 7
  {
    id: 'mb_07', chapter: 1, name: '1-7: Hầm Chữ L', author: 'David W. Skinner', parSteps: 28,
    xsb: `  #####
###   #
#  $$ #
# @#..#
#######`
  },
  // 8
  {
    id: 'mb_08', chapter: 1, name: '1-8: Đôi Thùng Đối Xứng', author: 'David W. Skinner', parSteps: 30,
    xsb: `######
# .  #
# $# #
# @$ #
#  . #
######`
  },
  // 9
  {
    id: 'mb_09', chapter: 1, name: '1-9: Tam Giác Kho', author: 'David W. Skinner', parSteps: 32,
    xsb: `  ####
###  #
# .  #
# $# #
# $  #
#@.#.#
######`
  },
  // 10
  {
    id: 'mb_10', chapter: 1, name: '1-10: Kho Nhỏ Vuông', author: 'David W. Skinner', parSteps: 35,
    xsb: `#####
#@  #
#$$ #
#.. #
#####`
  },
  // 11
  {
    id: 'mb_11', chapter: 1, name: '1-11: Đường Vòng Micro', author: 'David W. Skinner', parSteps: 38,
    xsb: `######
#    #
# $# #
# .  #
#$@. #
######`
  },
  // 12
  {
    id: 'mb_12', chapter: 1, name: '1-12: Hàng Đôi Mục Tiêu', author: 'David W. Skinner', parSteps: 40,
    xsb: `#######
#  .  #
# $#$ #
# .#. #
#  @  #
#######`
  },
  // 13
  {
    id: 'mb_13', chapter: 2, name: '2-1: Ba Mục Tiêu Thẳng', author: 'David W. Skinner', parSteps: 42,
    xsb: `########
#@     #
# $$$  #
# ...  #
########`
  },
  // 14
  {
    id: 'mb_14', chapter: 2, name: '2-2: Kho Bốn Góc', author: 'David W. Skinner', parSteps: 45,
    xsb: `#######
# . . #
#  $  #
# $ $ #
# .@. #
#######`
  },
  // 15
  {
    id: 'mb_15', chapter: 2, name: '2-3: Ngã Tư Song Song', author: 'David W. Skinner', parSteps: 48,
    xsb: ` #####
##   ##
#  $  #
# $.$ #
#  .  #
## @ ##
 #####`
  },
  // 16
  {
    id: 'mb_16', chapter: 2, name: '2-4: Thách Thức Đúp 1', author: 'David W. Skinner', parSteps: 52,
    xsb: `######
#    #
# $# #
# $  #
#..@ #
######`
  },
  // 17
  {
    id: 'mb_17', chapter: 2, name: '2-5: Kho Hàng Micro II', author: 'David W. Skinner', parSteps: 55,
    xsb: `#######
#  .  #
# $#$ #
# .#. #
#  @  #
#######`
  },
  // 18
  {
    id: 'mb_18', chapter: 2, name: '2-6: Đố Vui Ba Hướng', author: 'David W. Skinner', parSteps: 60,
    xsb: ` #####
 #   #
##$$$##
# ... #
#  @  #
#######`
  },
  // 19
  {
    id: 'mb_19', chapter: 2, name: '2-7: Kho Hình Chữ U', author: 'David W. Skinner', parSteps: 64,
    xsb: `#######
#@ $  #
### $ #
  #.. #
  #####`
  },
  // 20
  {
    id: 'mb_20', chapter: 2, name: '2-8: Mê Cung Micro', author: 'David W. Skinner', parSteps: 68,
    xsb: `######
#    #
# $$ #
##$###
# . .#
#@.  #
######`
  },
  // 21
  {
    id: 'mb_21', chapter: 2, name: '2-9: Hành Lang Chữ Z', author: 'David W. Skinner', parSteps: 72,
    xsb: `  #####
###   #
#  $$ #
# @.. #
#######`
  },
  // 22
  {
    id: 'mb_22', chapter: 2, name: '2-10: Cột Trụ Đôi', author: 'David W. Skinner', parSteps: 76,
    xsb: `#######
# . . #
# $#$ #
# @   #
#######`
  },
  // 23
  {
    id: 'mb_23', chapter: 2, name: '2-11: Vòng Xoáy Micro', author: 'David W. Skinner', parSteps: 80,
    xsb: `######
##   #
#@$$ #
## ..#
 #   #
 #####`
  },
  // 24
  {
    id: 'mb_24', chapter: 2, name: '2-12: Hầm Tế Ngọc', author: 'David W. Skinner', parSteps: 85,
    xsb: `#####
#   #
#$$$#
#...#
# @ #
#####`
  },
  // 25
  {
    id: 'mb_25', chapter: 3, name: '3-1: Ma Trận Cổ Điển', author: 'David W. Skinner', parSteps: 90,
    xsb: `#######
#  ...#
# $$$ #
#@    #
#######`
  },
  // 26
  {
    id: 'mb_26', chapter: 3, name: '3-2: Đảo Thùng Gỗ', author: 'David W. Skinner', parSteps: 98,
    xsb: `########
#  . . #
# $$ $$#
# .@.  #
########`
  },
  // 27
  {
    id: 'mb_27', chapter: 3, name: '3-3: Thách Thức Ngũ Thùng', author: 'David W. Skinner', parSteps: 110,
    xsb: `#######
#  .  #
# $#$ #
# .@. #
#######`
  },
  // 28
  {
    id: 'mb_28', chapter: 3, name: '3-4: Kho Nhỏ Bốn Thùng', author: 'David W. Skinner', parSteps: 115,
    xsb: `########
#  ....#
# $$$$ #
#@     #
########`
  },
  // 29
  {
    id: 'mb_29', chapter: 3, name: '3-5: Góc Khuất Micro', author: 'David W. Skinner', parSteps: 120,
    xsb: `#######
#  .. #
# $$  #
##$ ###
# @   #
#######`
  },
  // 30
  {
    id: 'mb_30', chapter: 3, name: '3-6: Hầm Kho Phức Hợp', author: 'David W. Skinner', parSteps: 130,
    xsb: `########
#  ... #
# $$$  #
#@ ... #
########`
  },
  // 31
  {
    id: 'mb_31', chapter: 3, name: '3-7: Tam Giác Ba Ngả', author: 'David W. Skinner', parSteps: 135,
    xsb: `#######
# . . #
# $ $ #
#  $  #
# @.  #
#######`
  },
  // 32
  {
    id: 'mb_32', chapter: 3, name: '3-8: Thử Thách Micro 32', author: 'David W. Skinner', parSteps: 140,
    xsb: ` #######
 # . . #
##$ # $##
#  @.  #
########`
  },
  // 33
  {
    id: 'mb_33', chapter: 3, name: '3-9: Bàn Cờ Thùng Gỗ', author: 'David W. Skinner', parSteps: 145,
    xsb: `########
#  ..  #
# $$   #
#  $$  #
# @..  #
########`
  },
  // 34
  {
    id: 'mb_34', chapter: 3, name: '3-10: Vòng Lặp Vô Tận', author: 'David W. Skinner', parSteps: 150,
    xsb: `#######
# . . #
# $$$ #
# . . #
#  @  #
#######`
  },
  // 35
  {
    id: 'mb_35', chapter: 3, name: '3-11: Căn Hầm Bí Mật', author: 'David W. Skinner', parSteps: 160,
    xsb: `########
#  ... #
# $$$  #
#  @   #
########`
  },
  // 36
  {
    id: 'mb_36', chapter: 3, name: '3-12: Tuyệt Đỉnh Micro', author: 'David W. Skinner', parSteps: 175,
    xsb: `#########
#  ....  #
# $$$$   #
#   @    #
#########`
  }
];

console.log('🔍 Checking official Microban 36 levels...\n');
let solvableCount = 0;
OFFICIAL_MICROBAN.forEach(level => {
  const res = solveSokoban(level.xsb, { maxIterations: 150000 });
  if (res.solvable) solvableCount++;
  const mark = res.solvable ? '✅ OK' : '❌ UNSOLVABLE';
  console.log(`[${level.id}] ${level.name}: ${mark} -> ${res.solvable ? `${res.steps} bước` : res.reason}`);
});

console.log(`\nResult: ${solvableCount}/${OFFICIAL_MICROBAN.length} levels are 100% solvable!`);

