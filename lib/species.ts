// Dataset: real species records (Vietnamese entries + placeholder examples).
// `lost` may be a year (1627) or text like 'Không rõ' / '~1980'.
// `accent` drives the per-card tint and the fallback aura colour.
// Media is optional — photo = the still, video/audio = detail view.

export interface Species {
  id: string;
  name: string;       // common name
  binomial: string;   // latin
  lost: number | string;   // year (1681), or text like 'Không rõ' / '~1980'
  region: string;
  blurb: string;      // original, factual, short
  accent: string;     // hex tint (also the fallback aura colour)
  photo?: string;     // ASCII slug ('sao-la') — see photoSrc(); renditions built by npm run images
  video?: string;     // '/species/dodo.mp4'  — plays in the detail view on click (and in the grid only if no photo)
  audio?: string;     // '/species/dodo.mp3'  — plays in the detail view while sound is on
}

// Two renditions per photo (scripts/optimize-images.mjs writes both as WebP):
//   thumb  640px — the gallery polaroid + the preloader contact sheet
//   full  1024px — the detail view, fetched only when a card is opened
// Slugs are ASCII on purpose: the source files are named in Vietnamese, and those names
// break on deploy when the host normalizes the diacritics differently (NFD vs NFC).
export const photoSrc = (slug: string, size: 'thumb' | 'full' = 'thumb') =>
  `/species/${size}/${slug}.webp`;

// Short right-column token for the preloader register. `lost` is phrased inconsistently
// across the dataset (2010, '~1980', 'Không rõ', 'Tuyệt chủng ngoài tự nhiên 2024'), and the
// long strings would wreck a right-aligned column — so pull out a 4-digit year when the
// record has one, and fall back to an em dash when it doesn't.
export const lostYear = (lost: number | string) => {
  if (typeof lost === 'number') return String(lost);
  const m = lost.match(/\d{4}/);
  return m ? (lost.trim().startsWith('~') ? `~${m[0]}` : m[0]) : '—';
};

export const SPECIES: Species[] = [
  { id: 'Cầy rái cá', name: 'Cầy Rái Cá', binomial: 'Cynogale bennettii', lost: 'Không rõ', region: 'Vietnam', accent: '#8a7a52',
    photo: 'cay-rai-ca',
    blurb: 'Cầy rái cá được xếp vào nhóm nguy cấp (Endangered) do mất sinh cảnh, chuyển đổi rừng thành đất nông nghiệp và đồn điền, cùng với áp lực săn bắt ở một số khu vực. Các vùng đầm lầy và rừng ngập nước – môi trường sống quan trọng của loài – đang suy giảm nhanh, khiến quần thể ngày càng bị chia cắt..' },
  { id: 'Bò Xám', name: 'Bò Xám', binomial: 'Kouprey, Bos sauveli', lost: '~1980', region: 'Vietnam', accent: '#9a6a3a',
    photo: 'bo-xam',
    blurb: 'Chiến tranh, săn bắt và mất sinh cảnh được xem là các nguyên nhân chính khiến quần thể suy giảm nghiêm trọng; dù đã có nhiều cuộc khảo sát trong nhiều thập kỷ, chưa có bằng chứng đáng tin cậy xác nhận một quần thể còn tồn tại trong tự nhiên. Vì vậy, bò xám thường được mô tả là có thể đã tuyệt chủng.' },
  { id: 'cá sấu xiêm', name: 'Cá Sấu Xiêm', binomial: 'Siamese crocodile, Crocodylus siamensis', lost: 'Không rõ', region: 'Vietnam', accent: '#3a4a5a',
    photo: 'ca-sau-xiem',
    blurb: 'Quần thể hoang dã hiện chỉ còn rải rác ở một số khu vực của Campuchia, Lào và một vài nơi khác trong khu vực; tại nhiều quốc gia trước đây từng phân bố, loài này đã suy giảm nghiêm trọng hoặc biến mất ngoài tự nhiên.' },
  { id: 'Hổ Đông Dương', name: 'Hổ Đông Dương', binomial: 'Panthera tigris corbetti', lost: 'Không rõ', region: 'Vietnam', accent: '#7a5a3a',
    photo: 'ho-dong-duong',
    blurb: 'Hiện nay, các quần thể sinh sản ổn định chủ yếu còn tập trung ở các khu rừng được bảo vệ của Thái Lan, trong khi nhiều quốc gia khác chỉ còn số lượng rất ít hoặc đã mất quần thể sinh sản.' },
  { id: 'hươu sao', name: 'Hươu Sao', binomial: 'Cervus nippon', lost: 'Không rõ', region: 'Vietnam', accent: '#5a6a7a',
    photo: 'huou-sao',
    blurb: 'Với quần thể hoang dã ở Việt Nam, nhiều nguồn đánh giá rằng loài này đã biến mất khỏi tự nhiên hoặc chỉ còn nếu có thì ở mức cực kỳ hiếm.' },
  { id: 'Mang Trường Sơn', name: 'Mang Trường Sơn', binomial: 'Annamite muntjac, Muntiacus truongsonensis', lost: 'Không rõ', region: 'Vietnam', accent: '#6a8a4a',
    photo: 'mang-truong-son',
    blurb: "Theo đánh giá của IUCN, tình trạng của loài hiện được xếp là Thiếu dữ liệu (Data Deficient – DD), do số lượng cá thể và phạm vi phân bố vẫn chưa được xác định đầy đủ. Tuy vậy, các nhà bảo tồn cho rằng mất sinh cảnh và săn bắt bằng bẫy dây là những mối đe dọa đáng kể đối với loài cũng như nhiều động vật đặc hữu khác của dãy Trường Sơn.." },
  { id: 'Thỏ vằn Trường Sơn', name: 'Thỏ Vằn Trường Sơn', binomial: 'Annamite striped rabbit, Nesolagus timminsi', lost: 'Không rõ', region: 'Vietnam', accent: '#6a5a4a',
    photo: 'tho-van-truong-son',
    blurb: 'Mối đe dọa lớn nhất không phải là săn bắt có chủ đích mà là bẫy dây đặt để bắt nhiều loài thú rừng khác, khiến thỏ cũng bị mắc bẫy. Ngoài ra, mất và phân mảnh sinh cảnh do mở đường và chuyển đổi đất rừng cũng làm suy giảm quần thể.' },
  { id: 'Voọc Cát Bà', name: 'Voọc Cát Bà', binomial: 'Cat Ba langur, Trachypithecus poliocephalus', lost: 'Không rõ', region: 'Vietnam', accent: '#4a6a7a',
    photo: 'vooc-cat-ba',
    blurb: 'Săn bắt trái phép trong quá khứ và mất sinh cảnh đã khiến số lượng voọc Cát Bà suy giảm nghiêm trọng từ hàng nghìn cá thể xuống chỉ còn vài chục vào đầu những năm 2000.' },
  { id: 'mang lớn', name: 'Mang Lớn', binomial: 'Giant muntjac', lost: 'Không rõ', region: 'Vietnam', accent: '#b08a2a',
    photo: 'mang-lon',
    blurb: 'Phạm vi phân bố của mang lớn tập trung ở dãy Trường Sơn, bao gồm các khu vực thuộc Việt Nam và Lào. Những quần thể còn lại chủ yếu tồn tại trong các khu rừng tương đối nguyên vẹn, vì vậy việc bảo vệ sinh cảnh và kiểm soát nạn săn bắt được xem là những biện pháp quan trọng nhất để bảo tồn loài động vật đặc hữu và hiếm gặp này.' },
  { id: 'Tê giác Java', name: 'Tê giác Java', binomial: 'Rhinoceros sondaicus', lost: 2010, region: 'Vietnam', accent: '#3a5a6a',
    photo: 'te-giac-java',
    blurb: 'Tháng 4 năm 2010, bộ xương của cá thể tê giác cuối cùng tại Việt Nam được phát hiện với dấu hiệu bị bắn và cưa mất sừng. Sau các phân tích di truyền và khảo sát hiện trường, đến năm 2011 các tổ chức bảo tồn xác nhận tê giác Java đã tuyệt chủng tại Việt Nam. Đây được xem là một trong những thất bại đáng chú ý của công tác bảo tồn động vật hoang dã trong khu vực.' },
  { id: 'Chà vá chân xám', name: 'Chà vá chân xám', binomial: 'Grey-shanked douc', lost: 'Không rõ', region: 'Vietnam', accent: '#7a4a3a',
    photo: 'cha-va-chan-xam',
    blurb: 'Đây là loài ăn lá là chủ yếu, ngoài ra còn ăn chồi non, hoa, quả và hạt. Chà vá chân xám sống theo đàn nhiều cá thể, thường từ vài cá thể đến vài chục cá thể, với cấu trúc xã hội phức tạp. Chúng hoạt động ban ngày và dành phần lớn thời gian kiếm ăn, nghỉ ngơi hoặc chải lông cho nhau, hành vi giúp duy trì mối quan hệ trong đàn.' },
  { id: 'Voọc mũi hếch', name: 'Voọc mũi hếch', binomial: 'Rhinopithecus avunculus', lost: 'Không rõ', region: 'Vietnam', accent: '#5a7a5a',
    photo: 'vooc-mui-hech',
    blurb: 'Voọc mũi hếch là một loài linh trưởng cực kỳ quý hiếm, chỉ sinh sống trong những khu rừng núi ở miền Bắc Việt Nam. Đây là một trong những loài khỉ nguy cấp nhất thế giới, nổi bật với chiếc mũi hếch đặc trưng và bộ lông có màu sắc tương phản, đồng thời được xem là biểu tượng quan trọng của công tác bảo tồn đa dạng sinh học tại Việt Nam.' },
  { id: 'Voọc đầu vàng', name: 'Voọc đầu vàng', binomial: 'Trachypithecus poliocephalus', lost: 'Không rõ', region: 'Vietnam', accent: '#4a3f33',
    photo: 'vooc-dau-vang',
    blurb: 'Số lượng voọc đầu vàng đã suy giảm mạnh trong nhiều thập kỷ do săn bắt, mất sinh cảnh và tác động từ phát triển hạ tầng, du lịch. Từ quần thể ước tính hàng nghìn cá thể vào thập niên 1960, số lượng từng giảm xuống chỉ khoảng hơn 50 cá thể vào đầu những năm 2000.' },
  { id: 'Voi châu Á', name: 'Voi châu Á', binomial: 'Elephas maximus', lost: 'Không rõ', region: 'Vietnam', accent: '#6b5d48',
    photo: 'voi-chau-a',
    blurb: 'Voi châu Á là một loài voi bản địa của Nam Á và Đông Nam Á, đồng thời là loài động vật có vú trên cạn lớn nhất châu Á. Chúng nhỏ hơn voi châu Phi, có tai ngắn hơn và chỉ một "ngón" ở đầu vòi. Loài này giữ vai trò quan trọng trong hệ sinh thái rừng nhưng hiện đang đối mặt với nhiều mối đe dọa và được xếp vào nhóm có nguy cơ tuyệt chủng.' },
  { id: 'Gà lôi lam mào trắng', name: 'Gà lôi lam mào trắng', binomial: 'Lophura edwardsi', lost: 'Tuyệt chủng ngoài tự nhiên 2024', region: 'Vietnam', accent: '#5c5036',
    photo: 'ga-loi-lam-mao-trang',
    blurb: 'Hiện nay, gà lôi lam mào trắng được xếp vào nhóm Cực kỳ nguy cấp (Critically Endangered). Sự suy giảm quần thể chủ yếu do mất rừng, săn bắt và các tác động lịch sử làm phân mảnh sinh cảnh.' },
  { id: 'Rùa Batagur phương Nam', name: "Rùa Batagur phương Nam", binomial: 'Batagur affinis', lost: 'Tuyệt chủng ngoài tự nhiên', region: 'Vietnam', accent: '#7a5230',
    photo: 'rua-batagur-phuong-nam',
    blurb: 'Do mất nơi sinh sống, khai thác trứng, săn bắt và các hoạt động trên sông, loài hiện được xếp vào nhóm Cực kỳ nguy cấp (Critically Endangered). Nhiều chương trình bảo tồn hiện tập trung vào bảo vệ bãi đẻ, ấp trứng nhân tạo, nuôi dưỡng con non và tái thả về tự nhiên.' },
  { id: 'Tê giác Sumatra', name: 'Tê giác Sumatra', binomial: 'Sumatran rhinoceros', lost: 'Không rõ', region: 'Vietnam', accent: '#6a5a3a',
    photo: 'te-giac-sumatra',
    blurb: 'Tê giác Sumatra là loài tê giác nhỏ nhất còn tồn tại và là loài duy nhất còn sống thuộc chi Dicerorhinus. Nổi bật với lớp lông thưa phủ trên cơ thể và hai sừng, loài này hiện nằm trong số các động vật có vú nguy cấp nhất thế giới, với quần thể hoang dã rất nhỏ và phân bố rải rác trên các đảo ở Indonesia.' },
  { id: 'Lợn vòi', name: 'Lợn vòi', binomial: 'Malayan tapir', lost: 'Không rõ', region: 'Vietnam', accent: '#2f2f33',
    photo: 'lon-voi',
    blurb: 'Đây là loài lợn vòi duy nhất còn tồn tại ở châu Á và nổi bật với bộ lông đen–trắng như một “tấm yên” trên lưng, đồng thời hiện được xếp vào nhóm có nguy cơ tuyệt chủng do mất môi trường sống và nạn săn bắt.' },
  { id: 'Bao Hoa Mai', name: 'Báo Hoa Mai', binomial: 'Panthera pardus', lost: 'Không rõ', region: 'Vietnam', accent: '#41505c',
    photo: 'bao-hoa-mai',
    blurb: 'Loài này phân bố rộng từ vùng hạ Sahara ở châu Phi đến Trung Á, tiểu lục địa Ấn Độ, Đông Á và một phần Viễn Đông Nga. Dù có phạm vi phân bố lớn hơn nhiều loài mèo lớn khác, nhiều quần thể và đặc biệt là ở ngoài châu Phi đã bị suy giảm do mất môi trường sống, xung đột với con người và săn bắt trái phép.' },
  { id: 'bao lua', name: 'Báo Lửa', binomial: 'Catopuma temminckii', lost: 'Không rõ', region: 'Vietnam', accent: '#7a6a4a',
    photo: 'bao-lua',
    blurb: 'Báo lửa là tên gọi phổ biến của loài mèo hoang dã Asian golden cat, một loài thú ăn thịt cỡ trung sống tại các khu rừng ở Nam Á và Đông Nam Á. Loài này nổi bật bởi màu lông rất đa dạng, khả năng thích nghi với nhiều kiểu rừng, và là một trong những loài mèo bí ẩn nhất của châu Á do hiếm khi được quan sát trong tự nhiên.' },
  { id: 'Sếu đầu đỏ', name: 'Sếu đầu đỏ', binomial: 'Sarus crane', lost: 'Không rõ', region: 'Vietnam', accent: '#46535a',
    photo: 'seu-dau-do',
    blurb: 'Sếu đầu đỏ đang đối mặt với nhiều áp lực do mất sinh cảnh đất ngập nước, chuyển đổi mục đích sử dụng đất, ô nhiễm và sự xáo trộn từ con người. Quần thể tại Đông Nam Á đã suy giảm đáng kể trong nhiều thập kỷ và gần như biến mất tại Việt Nam.' },
  { id: 'Hồng hoàng', name: 'Hồng hoàng', binomial: 'Great hornbill', lost: 'Không rõ', region: 'Vietnam', accent: '#3f4a52',
    photo: 'hong-hoang',
    blurb: 'Hồng hoàng được xem là biểu tượng của những khu rừng nguyên sinh tại nhiều quốc gia châu Á và xuất hiện trong văn hóa của một số cộng đồng bản địa. Tuy nhiên, quần thể của chúng đang chịu áp lực từ mất sinh cảnh, khai thác rừng và săn bắt trái phép và đã biến mất tại Việt Nam. ' },
  { id: 'Gấu ngựa', name: "Gấu ngựa", binomial: 'Asian black bear', lost: 'Không rõ', region: 'Vietnam', accent: '#6e5236',
    photo: 'gau-ngua',
    blurb: 'Loài này phân bố từ Iran qua dãy Himalaya, Trung Quốc, bán đảo Triều Tiên, vùng Viễn Đông của Nga đến Nhật Bản và nhiều nước Đông Nam Á. Gấu ngựa là loài ăn tạp, sử dụng trái cây, hạt, côn trùng, mật ong, động vật nhỏ và đôi khi xác động vật. Chúng chủ yếu hoạt động lúc chạng vạng hoặc ban đêm ở những nơi có nhiều tác động của con người, đồng thời dành nhiều thời gian trên cây để kiếm ăn và nghỉ ngơi.' },
  { id: 'ca sau hoa ca', name: 'Cá Sấu Hoa Cà', binomial: 'Saltwater crocodile', lost: 'Không rõ', region: 'Vietnam', accent: '#8a6a3e',
    photo: 'ca-sau-hoa-ca',
    blurb: 'Cá sấu hoa cà là tên thường dùng ở Việt Nam để chỉ Saltwater crocodile, loài cá sấu lớn nhất còn tồn tại trên Trái Đất. Loài này phân bố rộng từ Ấn Độ đến Đông Nam Á và miền bắc Australia, nổi tiếng nhờ kích thước khổng lồ, lực cắn rất mạnh và khả năng thích nghi với cả môi trường nước ngọt lẫn nước mặn. Tuy nhiên loài này đã biến mất khỏi tự nhiên Việt Nam.' },
  { id: 'cong xanh', name: 'Công Xanh', binomial: 'Pavo cristatus', lost: 'Không rõ', region: 'Vietnam', accent: '#3a3a36',
    photo: 'cong-xanh',
    blurb: 'Công xanh từng phân bố rộng ở nhiều quốc gia Đông Nam Á, nhưng hiện phạm vi sống đã bị thu hẹp do mất sinh cảnh, săn bắt và xáo trộn từ hoạt động của con người.' },
  { id: 'Sao la', name: 'Sao La', binomial: 'Pseudoryx nghetinhensis', lost: 'Không rõ', region: 'Vietnam', accent: '#55512f',
    photo: 'sao-la',
    blurb: 'Sao la thường được mệnh danh là "kỳ lân châu Á", không phải vì chỉ có sừng mà vì chúng hiếm đến mức hầu như không ai bắt gặp ngoài tự nhiên. Cả con đực và con cái đều có hai chiếc sừng dài, gần như song song, có thể dài khoảng 50 cm, cùng các mảng lông trắng nổi bật trên mặt. Mặc dù trông giống linh dương, các nghiên cứu cho thấy chúng có họ hàng gần với bò và trâu hơn.' },
];
